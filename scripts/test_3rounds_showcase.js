#!/usr/bin/env node
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const scriptPath = path.resolve(__dirname, "../script.js");
const code = fs.readFileSync(scriptPath, "utf-8");

class MockElement {
  constructor(id = "", tag = "div") {
    this.id = id;
    this.tagName = tag;
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.style = {};
    this.listeners = {};
    this.textContent = "";
    this.innerHTML_ = "";
    this.className = "";
    this.checked = true;
  }
  set innerHTML(val) { this.innerHTML_ = val; }
  get innerHTML() { return this.innerHTML_; }
  getAttribute(k) { return this.attributes[k] || null; }
  setAttribute(k, v) { this.attributes[k] = v; }
  appendChild(el) { this.children.push(el); return el; }
  querySelector(sel) { return new MockElement(); }
  querySelectorAll(sel) { return []; }
  addEventListener(event, fn) {
    this.listeners[event] = this.listeners[event] || [];
    this.listeners[event].push(fn);
  }
  click() {
    if (this.listeners["click"]) this.listeners["click"].forEach((fn) => fn());
  }
}

const elementMap = new Map();
const mockDocument = {
  getElementById(id) {
    if (!elementMap.has(id)) elementMap.set(id, new MockElement(id));
    return elementMap.get(id);
  },
  createElement(tag) { return new MockElement("", tag); },
  querySelectorAll(sel) { return []; }
};

const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, val) => { store[key] = val.toString(); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

const sandbox = {
  console,
  document: mockDocument,
  localStorage: mockLocalStorage,
  fetch: () => Promise.reject(new Error("Mock fetch not configured")),
  alert: (msg) => console.log("ALERT:", msg),
  Math,
  Array,
  Object,
  Set,
  Map,
  JSON,
  parseInt,
  parseFloat,
  decodeURIComponent,
  setTimeout,
  clearTimeout,
};

vm.createContext(sandbox);

const testHook = `
;
this.attackers = attackers;
this.defenders = defenders;
this.extractName = extractName;
this.DEFAULT_PLAYER_ROSTERS = DEFAULT_PLAYER_ROSTERS;
this.getPlayerRoster = getPlayerRoster;
this.getPlayerPool = getPlayerPool;
this.savePlayerRoster = savePlayerRoster;
this.squadState = squadState;
this.randomizeSquadRounds = randomizeSquadRounds;
this.rerollPlayerSide = rerollPlayerSide;
this.rerollPlayerRound = rerollPlayerRound;
this.changeAllActive = changeAllActive;
this.setRoundFilter = setRoundFilter;
this.renderSquad = renderSquad;
this.setSquad = (s) => { currentSquad = s; };
this.getSquad = () => currentSquad;
`;

vm.runInContext(code + testHook, sandbox);

console.log("==================================================");
console.log("TEST SUITE: 3-Round Global Uniqueness & Randomizer");
console.log("==================================================");

// TEST 1: 5-Player Squad (Squad 1) Global Uniqueness (15 distinct attackers & defenders)
console.log("\n[1/6] Testing Squad 1 (5 Players: Bagieta, MegaPała, Synek, Squizy, Ten piąty)...");
const squad1 = ["Bagieta", "MegaPała", "Synek", "Squizy", "Ten piąty"];
sandbox.setSquad(squad1);

for (let iter = 1; iter <= 200; iter++) {
  sandbox.randomizeSquadRounds(squad1);
  const state = sandbox.squadState;

  const allAtts = [];
  const allDefs = [];
  squad1.forEach((player) => {
    if (!state[player] || state[player].attackers.length !== 3 || state[player].defenders.length !== 3) {
      throw new Error(`Squad 1: ${player} does not have 3 attackers and 3 defenders!`);
    }
    allAtts.push(...state[player].attackers);
    allDefs.push(...state[player].defenders);
  });

  if (new Set(allAtts).size !== 15) {
    throw new Error(`Squad 1: Duplicate attacker found! Expected 15 unique, got ${new Set(allAtts).size}`);
  }
  if (new Set(allDefs).size !== 15) {
    throw new Error(`Squad 1: Duplicate defender found! Expected 15 unique, got ${new Set(allDefs).size}`);
  }
}
console.log("  -> Squad 1 PASSED: 15/15 unique attackers and defenders across 200 iterations!");

// TEST 2: Squad 2 (Restricted Roster Squad) Global Uniqueness & Restrictions
console.log("\n[2/6] Testing Squad 2 (Restricted Players: Bagieta, Error, Ramywo, Natashi)...");
const squad2 = ["Bagieta", "Error", "Ramywo", "Natashi"];
sandbox.setSquad(squad2);

const natashiBannedAtt = new Set(["Buck", "Capitao", "Jackal", "Ying", "Dokkaebi", "Gridlock", "Nokk", "Amaru", "Ace", "Flores", "Sens", "Ram", "Solid Snake"]);
const natashiBannedDef = new Set(["Echo", "Vigil", "Alibi", "Clash", "Warden", "Wamai", "Oryx", "Fenrir", "Skopos", "Denari", "Noor"]);
const ramywoBannedAtt = new Set(["Blackbeard", "Gridlock", "Amaru"]);
const ramywoBannedDef = new Set(["Oryx", "Skopos", "Noor"]);

for (let iter = 1; iter <= 500; iter++) {
  sandbox.randomizeSquadRounds(squad2);
  const state = sandbox.squadState;

  const allAtts = [];
  const allDefs = [];
  squad2.forEach((player) => {
    allAtts.push(...state[player].attackers);
    allDefs.push(...state[player].defenders);

    // Verify restrictions
    state[player].attackers.forEach((op) => {
      const name = sandbox.extractName(op);
      if (player === "Error" && name === "Sens") throw new Error("Error received Sens!");
      if (player === "Natashi" && natashiBannedAtt.has(name)) throw new Error(`Natashi received banned ${name}!`);
      if (player === "Ramywo" && ramywoBannedAtt.has(name)) throw new Error(`Ramywo received banned ${name}!`);
    });

    state[player].defenders.forEach((op) => {
      const name = sandbox.extractName(op);
      if (player === "Error" && name === "Skopos") throw new Error("Error received Skopos!");
      if (player === "Natashi" && natashiBannedDef.has(name)) throw new Error(`Natashi received banned ${name}!`);
      if (player === "Ramywo" && ramywoBannedDef.has(name)) throw new Error(`Ramywo received banned ${name}!`);
    });
  });

  // Global uniqueness: 12 distinct attackers and 12 distinct defenders
  if (new Set(allAtts).size !== 12) {
    throw new Error(`Squad 2: Duplicate attacker found! Expected 12 unique, got ${new Set(allAtts).size}`);
  }
  if (new Set(allDefs).size !== 12) {
    throw new Error(`Squad 2: Duplicate defender found! Expected 12 unique, got ${new Set(allDefs).size}`);
  }
}
console.log("  -> Squad 2 PASSED: 12/12 unique operators and all player pool restrictions strictly respected!");

// TEST 3: Individual Single Round Reroll (rerollPlayerRound)
console.log("\n[3/6] Testing Single Round Reroll (rerollPlayerRound)...");
sandbox.setSquad(squad2);
sandbox.randomizeSquadRounds(squad2);

for (let iter = 1; iter <= 1000; iter++) {
  const player = squad2[Math.floor(Math.random() * squad2.length)];
  const side = Math.random() > 0.5 ? "attackers" : "defenders";
  const roundIdx = Math.floor(Math.random() * 3);

  const prevOp = sandbox.squadState[player][side][roundIdx];
  sandbox.rerollPlayerRound(player, side, roundIdx);
  const newOp = sandbox.squadState[player][side][roundIdx];

  // Invariant 1: In player pool
  const roster = sandbox.getPlayerPool(player, side);
  if (!roster.includes(newOp)) {
    throw new Error(`${player} reroll gave disallowed op: ${sandbox.extractName(newOp)}`);
  }

  // Invariant 2: Global uniqueness across entire active squad
  const allSideOps = [];
  squad2.forEach((p) => {
    allSideOps.push(...sandbox.squadState[p][side]);
  });
  if (new Set(allSideOps).size !== 12) {
    throw new Error(`Duplicate detected after rerollPlayerRound on ${player} ${side} R${roundIdx + 1}!`);
  }
}
console.log("  -> Single round reroll PASSED: 1000 rerolls with zero duplicates and strict pool adherence!");

// TEST 4: Player Side Reroll (rerollPlayerSide)
console.log("\n[4/6] Testing Player Side Reroll (rerollPlayerSide)...");
sandbox.setSquad(squad2);
sandbox.randomizeSquadRounds(squad2);

for (let iter = 1; iter <= 1000; iter++) {
  const player = squad2[Math.floor(Math.random() * squad2.length)];
  const side = Math.random() > 0.5 ? "attackers" : "defenders";

  sandbox.rerollPlayerSide(player, side);

  // Invariant 1: In player pool
  const roster = sandbox.getPlayerPool(player, side);
  sandbox.squadState[player][side].forEach((op) => {
    if (!roster.includes(op)) {
      throw new Error(`${player} reroll side gave disallowed op: ${sandbox.extractName(op)}`);
    }
  });

  // Invariant 2: Global uniqueness across entire active squad
  const allSideOps = [];
  squad2.forEach((p) => {
    allSideOps.push(...sandbox.squadState[p][side]);
  });
  if (new Set(allSideOps).size !== 12) {
    throw new Error(`Duplicate detected after rerollPlayerSide on ${player} ${side}!`);
  }
}
console.log("  -> Player side reroll PASSED: 1000 rerolls with zero duplicates across all rounds!");

// TEST 5: Global Change All Active (changeAllActive)
console.log("\n[5/6] Testing Change All Active (changeAllActive)...");
for (let iter = 1; iter <= 200; iter++) {
  sandbox.changeAllActive();
  const state = sandbox.squadState;
  const allAtts = [];
  const allDefs = [];
  squad2.forEach((p) => {
    allAtts.push(...state[p].attackers);
    allDefs.push(...state[p].defenders);
  });
  if (new Set(allAtts).size !== 12 || new Set(allDefs).size !== 12) {
    throw new Error(`changeAllActive produced duplicate operators!`);
  }
}
console.log("  -> Change All Active PASSED: 200 global redraws completely unique!");

// TEST 6: Round View Filter Configuration
console.log("\n[6/6] Testing Round View Filter Functionality...");
["all", "1", "2", "3", 1, 2, 3].forEach((filterVal) => {
  sandbox.setRoundFilter(filterVal);
  const container = sandbox.document.getElementById("squadContainer");
  if (container.getAttribute("data-round-filter") !== String(filterVal)) {
    throw new Error(`setRoundFilter failed to set data-round-filter for ${filterVal}`);
  }
});
console.log("  -> Round view filter PASSED: state and DOM attributes properly configured!");

console.log("\n==================================================");
console.log("ALL TESTS PASSED! 100% COMPLIANCE CONFIRMED.");
console.log("==================================================");
