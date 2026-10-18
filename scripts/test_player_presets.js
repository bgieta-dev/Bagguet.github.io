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

// Export closures for testing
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

console.log("[1/4] Loaded script.js into VM sandbox");

if (!sandbox.DEFAULT_PLAYER_ROSTERS) {
  console.error("FAIL: DEFAULT_PLAYER_ROSTERS not exported/defined in script.js");
  process.exit(1);
}

const rosters = sandbox.DEFAULT_PLAYER_ROSTERS;
console.log("[2/4] Validating default player presets...");

// Bagieta
const bagieta = rosters["Bagieta"] || rosters["bagieta"];
if (!bagieta || bagieta.attackers.length !== 39 || bagieta.defenders.length !== 39) {
  console.error("FAIL: Bagieta preset incorrect", bagieta);
  process.exit(1);
}
console.log("  -> Bagieta: 39 Attackers, 39 Defenders (all)");

// Error
const error = rosters["Error"] || rosters["error"];
if (!error || error.attackers.includes("gallery/attackers/R6S_Sens_Icon_2022_allmode.png") ||
    error.defenders.includes("gallery/defenders/150px-R6S_Skopos_Icon_2024_allmode.png") ||
    error.attackers.length !== 38 || error.defenders.length !== 38) {
  console.error("FAIL: Error preset incorrect", error);
  process.exit(1);
}
console.log("  -> Error: no Sens (38 att), no Skopos (38 def)");
// Natashi
const natashi = rosters["Natashi"] || rosters["natashi"];
if (!natashi || natashi.attackers.length !== 26 || natashi.defenders.length !== 28) {
  console.error("FAIL: Natashi preset incorrect", natashi);
  process.exit(1);
}
console.log("  -> Natashi: 26 Attackers, 28 Defenders");

// Ramywo
const ramywo = rosters["Ramywo"] || rosters["ramywo"];
if (!ramywo || ramywo.attackers.length !== 36 || ramywo.defenders.length !== 36) {
  console.error("FAIL: Ramywo preset incorrect", ramywo);
  process.exit(1);
}
console.log("  -> Ramywo: 36 Attackers, 36 Defenders");

console.log("[3/4] Testing randomizer with restricted player squad...");
sandbox.setSquad(["Bagieta", "Error", "Ramywo", "Natashi"]);
sandbox.renderSquad();

const assignedAtt = [];
const assignedDef = [];

for (let i = 0; i < 4; i++) {
  const attImg = sandbox.document.getElementById(`randomAttacker-${i}`);
  const defImg = sandbox.document.getElementById(`randomDefender-${i}`);
  assignedAtt.push(attImg.dataset.src);
  assignedDef.push(defImg.dataset.src);
}

console.log("Assigned squad Attackers:", assignedAtt.map(s => sandbox.extractName(s)));
console.log("Assigned squad Defenders:", assignedDef.map(s => sandbox.extractName(s)));

// Invariant: Uniqueness per squad
if (new Set(assignedAtt).size !== 4) {
  console.error("FAIL: Duplicate attacker assigned in squad draw!");
  process.exit(1);
}
if (new Set(assignedDef).size !== 4) {
  console.error("FAIL: Duplicate defender assigned in squad draw!");
  process.exit(1);
}

// Invariant: Player restrictions respected
const playerNames = ["Bagieta", "Error", "Ramywo", "Natashi"];
for (let i = 0; i < 4; i++) {
  const p = playerNames[i];
  const pRoster = sandbox.getPlayerRoster(p);
  if (!pRoster.attackers.includes(assignedAtt[i])) {
    console.error(`FAIL: ${p} received disallowed attacker ${sandbox.extractName(assignedAtt[i])}`);
    process.exit(1);
  }
  if (!pRoster.defenders.includes(assignedDef[i])) {
    console.error(`FAIL: ${p} received disallowed defender ${sandbox.extractName(assignedDef[i])}`);
    process.exit(1);
  }
}
console.log("  -> Player pool restriction invariants PASSED!");

console.log("[4/4] Testing reroll mechanics...");
sandbox.document.getElementById("attackerBtn-3").click(); // Natashi reroll
const natashiNewAtt = sandbox.document.getElementById("randomAttacker-3").dataset.src;
const natashiRoster = sandbox.getPlayerRoster("Natashi");
if (!natashiRoster.attackers.includes(natashiNewAtt)) {
  console.error(`FAIL: Natashi reroll gave disallowed attacker: ${sandbox.extractName(natashiNewAtt)}`);
  process.exit(1);
}
console.log("  -> Individual reroll strictly adheres to player pool!");

console.log("\nSUCCESS: All player preset and restriction tests passed!");
