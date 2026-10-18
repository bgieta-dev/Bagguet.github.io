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
    if (this.listeners["click"]) this.listeners["click"].forEach(fn => fn());
  }
}

const elementMap = new Map();
const mockDocument = {
  getElementById(id) {
    if (!elementMap.has(id)) elementMap.set(id, new MockElement(id));
    return elementMap.get(id);
  },
  createElement(tag) { return new MockElement("", tag); }
};

const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: (k) => store[k] || null,
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
    clear: () => { store = {}; }
  };
})();

const sandbox = {
  document: mockDocument,
  window: { addEventListener() {} },
  localStorage: mockLocalStorage,
  console,
  Math,
  decodeURIComponent
};

vm.createContext(sandbox);

const testHook = `
;
this.attackers = attackers;
this.defenders = defenders;
this.extractName = extractName;
this.DEFAULT_PLAYER_ROSTERS = typeof DEFAULT_PLAYER_ROSTERS !== 'undefined' ? DEFAULT_PLAYER_ROSTERS : null;
this.getPlayerRoster = typeof getPlayerRoster !== 'undefined' ? getPlayerRoster : null;
this.savePlayerRoster = typeof savePlayerRoster !== 'undefined' ? savePlayerRoster : null;
this.renderSquad = renderSquad;
this.setSquad = (s) => { currentSquad = s; };
this.getAvailable = () => ({ availableAttackers, availableDefenders });
`;

vm.runInContext(code + testHook, sandbox);

const squadData = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../squad1.json"), "utf-8"));
const squad = squadData.squad;

console.log(`[STRESS TEST] Target Squad: ${JSON.stringify(squad)}`);

const ITERATIONS = 1000;
let duplicatesCount = 0;
let errorViolations = 0;
let natashiViolations = 0;
let ramywoViolations = 0;
let rerollDuplicatesCount = 0;
let rerollViolations = 0;

const natashiAllowedAtt = new Set([
  "Striker", "Sledge", "Thatcher", "Ash", "Thermite", "Twitch",
  "Montagne", "Glaz", "Fuze", "Blitz", "IQ", "Blackbeard",
  "Hibana", "Zofia", "Lion", "Finka", "Maverick", "Nomad",
  "Kali", "Iana", "Zero", "Osa", "Grim", "Brava", "Deimos", "Rauora"
]);

const natashiAllowedDef = new Set([
  "Sentry", "Smoke", "Mute", "Castle", "Pulse", "Doc", "Rook",
  "Kapkan", "Tachanka", "Jager", "Bandit", "Frost", "Valkyrie",
  "Caveira", "Mira", "Lesion", "Ela", "Maestro", "Kaid", "Mozzie",
  "Goyo", "Melusi", "Aruni", "Thunderbird", "Thorn", "Azami",
  "Solis", "Tubarao"
]);

const ramywoBannedAtt = new Set(["Blackbeard", "Gridlock", "Amaru"]);
const ramywoBannedDef = new Set(["Oryx", "Skopos", "Noor"]);
sandbox.setSquad(squad);

function checkSquadInvariants(iter, stage) {
  const assignedAtt = [];
  const assignedDef = [];

  for (let i = 0; i < squad.length; i++) {
    const attImg = sandbox.document.getElementById(`randomAttacker-${i}`);
    const defImg = sandbox.document.getElementById(`randomDefender-${i}`);
    assignedAtt.push(attImg.dataset.src);
    assignedDef.push(defImg.dataset.src);
  }

  // 1. Uniqueness check
  const attSet = new Set(assignedAtt);
  const defSet = new Set(assignedDef);
  if (attSet.size !== squad.length || defSet.size !== squad.length) {
    if (stage === "draw") duplicatesCount++;
    else rerollDuplicatesCount++;
    console.error(`Iteration ${iter} [${stage}]: DUPLICATE DETECTED! Atts: ${attSet.size}/${squad.length}, Defs: ${defSet.size}/${squad.length}`);
  }

  // 2. Player restriction checks
  squad.forEach((player, idx) => {
    const attName = sandbox.extractName(assignedAtt[idx]);
    const defName = sandbox.extractName(assignedDef[idx]);

    if (player.toLowerCase() === "error") {
      if (attName === "Sens" || defName === "Skopos") {
        if (stage === "draw") errorViolations++;
        else rerollViolations++;
        console.error(`Iteration ${iter} [${stage}]: Error received restricted op! Att=${attName}, Def=${defName}`);
      }
    } else if (player.toLowerCase() === "natashi") {
      if (!natashiAllowedAtt.has(attName) || !natashiAllowedDef.has(defName)) {
        if (stage === "draw") natashiViolations++;
        else rerollViolations++;
        console.error(`Iteration ${iter} [${stage}]: Natashi received locked op! Att=${attName}, Def=${defName}`);
      }
    } else if (player.toLowerCase() === "ramywo") {
      if (ramywoBannedAtt.has(attName) || ramywoBannedDef.has(defName)) {
        if (stage === "draw") ramywoViolations++;
        else rerollViolations++;
        console.error(`Iteration ${iter} [${stage}]: Ramywo received restricted op! Att=${attName}, Def=${defName}`);
      }
    }
  });
}

for (let iter = 1; iter <= ITERATIONS; iter++) {
  elementMap.clear();
  sandbox.renderSquad();
  checkSquadInvariants(iter, "draw");

  // Perform random rerolls across squad members
  for (let r = 0; r < squad.length; r++) {
    sandbox.document.getElementById(`attackerBtn-${r}`).click();
    sandbox.document.getElementById(`defenderBtn-${r}`).click();
  }
  checkSquadInvariants(iter, "reroll");
}

console.log("\n--- STRESS TEST RESULTS ---");
console.log(`Squad Draws Tested: ${ITERATIONS}`);
console.log(`Squad Rerolls Tested: ${ITERATIONS * squad.length * 2}`);
console.log(`Duplicate Invariant Violations (Draw): ${duplicatesCount}`);
console.log(`Duplicate Invariant Violations (Reroll): ${rerollDuplicatesCount}`);
console.log(`Error Invariant Violations (Draw): ${errorViolations}`);
console.log(`Natashi Invariant Violations (Draw): ${natashiViolations}`);
console.log(`Ramywo Invariant Violations (Draw): ${ramywoViolations}`);
console.log(`Reroll Restriction Violations: ${rerollViolations}`);

const passed = (
  duplicatesCount === 0 &&
  errorViolations === 0 &&
  natashiViolations === 0 &&
  ramywoViolations === 0 &&
  rerollDuplicatesCount === 0 &&
  rerollViolations === 0
);

if (passed) {
  console.log("\nOVERALL VERDICT: PASSED (100% compliance across all iterations)");
  process.exit(0);
} else {
  console.error("\nOVERALL VERDICT: FAILED");
  process.exit(1);
}
