const attackers = [
  "gallery/attackers/150px-R6S_Ace_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Amaru_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Ash_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Blackbeard_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Blitz_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Brava_Icon_2023_allmode.png",
  "gallery/attackers/150px-R6S_Buck_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Capitao_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Deimos_Operator_Icon.png",
  "gallery/attackers/150px-R6S_Dokkaebi_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Finka_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Flores_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Fuze_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Glaz_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Gridlock_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Grim_Icon_2022_allmode.png",
  "gallery/attackers/150px-R6S_Hibana_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_IQ_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Iana_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Jackal_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Kali_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Lion_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Maverick_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Montagne_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Nokk_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Nomad_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Osa_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Ram_Icon_2022_allmode.png",
  "gallery/attackers/150px-R6S_Sledge_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Striker_Operator_Icon.png",
  "gallery/attackers/150px-R6S_Thatcher_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Thermite_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Twitch_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Ying_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Zero_Icon_2021_allmode.png",
  "gallery/attackers/150px-R6S_Zofia_Icon_2021_allmode.png",
  "gallery/attackers/R6S_Rauora_Icon_2025_allmode.png",
  "gallery/attackers/R6S_Sens_Icon_2022_allmode.png",
  "gallery/attackers/R6S_Solid Snake_Icon_2026_allmode.png",
];

const defenders = [
  "gallery/defenders/150px-R6S_Alibi_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Aruni_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Azami_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Bandit_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Castle_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Caveira_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Clash_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Doc_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Echo_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Ela_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Frost_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Goyo_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Jager_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Kaid_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Kapkan_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Lesion_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Maestro_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Melusi_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Mira_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Mozzie_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Mute_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Oryx_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Pulse_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Rook_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Sentry_Operator_Icon.png",
  "gallery/defenders/150px-R6S_Skopos_Icon_2024_allmode.png",
  "gallery/defenders/150px-R6S_Smoke_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Solis_Icon_2022_allmode.png",
  "gallery/defenders/150px-R6S_Tachanka_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Thorn_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Thunderbird_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Tubarao_Operator_Icon.png",
  "gallery/defenders/150px-R6S_Valkyrie_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Vigil_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Wamai_Icon_2021_allmode.png",
  "gallery/defenders/150px-R6S_Warden_Icon_2021_allmode.png",
  "gallery/defenders/161px-R6S_Fenrir_Operator_Icon.png",
  "gallery/defenders/R6S_Denari_Icon_2025_allmode.png",
  "gallery/defenders/R6S_Noor_Icon_2026_allmode.png",
];

let availableAttackers = [...attackers];
let availableDefenders = [...defenders];
let currentSquad = [];
let currentRoundFilter = "all";

// Helper to extract operator name from file path/URL
function extractName(src) {
  if (!src) return "";
  const decoded = decodeURIComponent(src);
  const match = decoded.match(/R6S_(.+?)_/);
  return match ? match[1] : "";
}

// Default player roster presets matching player_rosters.json
const DEFAULT_PLAYER_ROSTERS = {
  Bagieta: {
    attackers: [...attackers],
    defenders: [...defenders],
  },
  Error: {
    attackers: attackers.filter((op) => extractName(op) !== "Sens"),
    defenders: defenders.filter((op) => extractName(op) !== "Skopos"),
  },
  Natashi: {
    attackers: attackers.filter(
      (op) =>
        ![
          "Buck",
          "Capitao",
          "Jackal",
          "Ying",
          "Dokkaebi",
          "Gridlock",
          "Nokk",
          "Amaru",
          "Ace",
          "Flores",
          "Sens",
          "Ram",
          "Solid Snake",
        ].includes(extractName(op))
    ),
    defenders: defenders.filter(
      (op) =>
        ![
          "Echo",
          "Vigil",
          "Alibi",
          "Clash",
          "Warden",
          "Wamai",
          "Oryx",
          "Fenrir",
          "Skopos",
          "Denari",
          "Noor",
        ].includes(extractName(op))
    ),
  },
  Ramywo: {
    attackers: attackers.filter(
      (op) =>
        ![
          "Blackbeard",
          "Gridlock",
          "Amaru",
        ].includes(extractName(op))
    ),
    defenders: defenders.filter(
      (op) =>
        ![
          "Oryx",
          "Skopos",
          "Noor",
        ].includes(extractName(op))
    ),
  },
};

// Lowercase aliases for case-insensitive lookup
DEFAULT_PLAYER_ROSTERS.bagieta = DEFAULT_PLAYER_ROSTERS.Bagieta;
DEFAULT_PLAYER_ROSTERS.error = DEFAULT_PLAYER_ROSTERS.Error;
DEFAULT_PLAYER_ROSTERS.natashi = DEFAULT_PLAYER_ROSTERS.Natashi;
DEFAULT_PLAYER_ROSTERS.ramywo = DEFAULT_PLAYER_ROSTERS.Ramywo;

// State object storing 3 rounds for each player
// squadState[player] = { attackers: [op1, op2, op3], defenders: [op1, op2, op3], active: boolean }
const squadState = {};

// Helper to shuffle array copy
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Get roster for player from localStorage or presets
function getPlayerRoster(playerName) {
  if (!playerName) {
    return { attackers: [...attackers], defenders: [...defenders] };
  }

  const storageKey = `r6s_roster_${playerName.toLowerCase()}`;
  if (typeof localStorage !== "undefined") {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (
          parsed &&
          Array.isArray(parsed.attackers) &&
          Array.isArray(parsed.defenders)
        ) {
          return {
            attackers: [...parsed.attackers],
            defenders: [...parsed.defenders],
          };
        }
      }
    } catch (e) {
      console.warn(`Could not load roster for ${playerName} from localStorage:`, e);
    }
  }

  const defaultKey = Object.keys(DEFAULT_PLAYER_ROSTERS).find(
    (k) => k.toLowerCase() === playerName.toLowerCase()
  );
  if (defaultKey && DEFAULT_PLAYER_ROSTERS[defaultKey]) {
    const preset = DEFAULT_PLAYER_ROSTERS[defaultKey];
    return {
      attackers: [...preset.attackers],
      defenders: [...preset.defenders],
    };
  }

  return {
    attackers: [...attackers],
    defenders: [...defenders],
  };
}

// Helper to get player pool, optionally for a specific side
function getPlayerPool(playerName, side) {
  const roster = getPlayerRoster(playerName);
  if (!side) return roster;
  if (side === "attacker" || side === "attackers") return roster.attackers;
  if (side === "defender" || side === "defenders") return roster.defenders;
  return roster;
}

// Save custom roster for player into localStorage
function savePlayerRoster(playerName, roster) {
  if (!playerName || !roster) return;
  const storageKey = `r6s_roster_${playerName.toLowerCase()}`;
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(storageKey, JSON.stringify(roster));
    } catch (e) {
      console.warn(`Could not save roster for ${playerName} to localStorage:`, e);
    }
  }
}

// Helper to determine active squad members
function getActiveMembers() {
  if (!currentSquad || currentSquad.length === 0) return [];
  return currentSquad.filter((member, index) => {
    if (typeof document !== "undefined") {
      const toggle = document.getElementById(`switch-${index}`);
      if (toggle && typeof toggle.checked === "boolean") return toggle.checked;
    }
    if (squadState[member] && typeof squadState[member].active === "boolean") {
      return squadState[member].active;
    }
    return true;
  });
}

// Get all currently assigned operators on board for a side across active players and all 3 rounds
function getAllCurrentlyAssigned(side) {
  const assigned = new Set();
  const active = getActiveMembers();
  for (const player of active) {
    if (squadState[player] && Array.isArray(squadState[player][side])) {
      for (const op of squadState[player][side]) {
        if (op) assigned.add(op);
      }
    }
  }
  return assigned;
}

// Randomize 3 rounds for squad ensuring NO DUPLICATES AT ALL across the entire squad and all 3 rounds
function randomizeSquadRounds(squad, activeMembers) {
  if (!squad || squad.length === 0) return squadState;

  const targetActive = activeMembers
    ? activeMembers
    : squad.filter((m) => !squadState[m] || squadState[m].active !== false);

  const activeSet = new Set(targetActive.map((m) => m.toLowerCase()));

  // Ensure state objects exist for all squad members
  squad.forEach((member) => {
    if (!squadState[member]) {
      squadState[member] = {
        attackers: ["", "", ""],
        defenders: ["", "", ""],
        active: activeSet.has(member.toLowerCase()),
      };
    } else {
      squadState[member].active = activeSet.has(member.toLowerCase());
    }
  });

  const activeSquad = squad.filter((m) => activeSet.has(m.toLowerCase()));

  ["attackers", "defenders"].forEach((side) => {
    // Sort active members by pool size ascending (MRV heuristic)
    const sortedActive = [...activeSquad].sort(
      (a, b) => getPlayerPool(a, side).length - getPlayerPool(b, side).length
    );

    const slots = [];
    for (const player of sortedActive) {
      for (let r = 0; r < 3; r++) {
        slots.push({ player, round: r });
      }
    }

    const assigned = {};
    for (const player of activeSquad) {
      assigned[player] = ["", "", ""];
    }

    const globalUsed = new Set();

    function solve(slotIdx) {
      if (slotIdx >= slots.length) return true;
      const { player, round } = slots[slotIdx];
      const pool = getPlayerPool(player, side);
      const candidates = shuffleArray(pool.filter((op) => !globalUsed.has(op)));

      for (const op of candidates) {
        globalUsed.add(op);
        assigned[player][round] = op;
        if (solve(slotIdx + 1)) return true;
        globalUsed.delete(op);
      }
      return false;
    }

    const success = solve(0);

    if (!success) {
      // Fallback if pools are extremely restricted
      for (const player of activeSquad) {
        const pool = getPlayerPool(player, side);
        const shuffled = shuffleArray([...pool]);
        for (let r = 0; r < 3; r++) {
          assigned[player][r] = shuffled[r % shuffled.length];
        }
      }
    }

    for (const player of activeSquad) {
      squadState[player][side] = assigned[player];
    }

    // Inactive squad members receive valid distinct operators from their pool
    squad.forEach((member) => {
      if (!activeSet.has(member.toLowerCase())) {
        const pool = getPlayerPool(member, side);
        const shuffled = shuffleArray([...pool]);
        squadState[member][side] = [
          shuffled[0] || "",
          shuffled[1] || shuffled[0] || "",
          shuffled[2] || shuffled[0] || "",
        ];
      }
    });
  });

  return squadState;
}

// Reroll single round operator for player (must not collide with ANY active operator on board on that side)
function rerollPlayerRound(player, side, roundIndex) {
  if (!squadState[player] || !squadState[player][side]) return;
  const pool = getPlayerPool(player, side);
  const currentOp = squadState[player][side][roundIndex];

  // Collect all currently assigned operators on that side, excluding this slot
  const allAssigned = getAllCurrentlyAssigned(side);
  if (currentOp) {
    allAssigned.delete(currentOp);
  }

  // Candidates must not collide with any operator currently on board
  let candidates = pool.filter((op) => !allAssigned.has(op));

  // If impossible without duplicate (extremely restricted custom pool), relax
  if (candidates.length === 0) {
    const usedBySelfInOtherRounds = new Set(
      squadState[player][side].filter((_, idx) => idx !== roundIndex)
    );
    candidates = pool.filter((op) => !usedBySelfInOtherRounds.has(op));
  }
  if (candidates.length === 0) {
    candidates = [...pool];
  }

  const diffCandidates = candidates.filter((op) => op !== currentOp);
  const pickPool = diffCandidates.length > 0 ? diffCandidates : candidates;

  const newOp = pickPool[Math.floor(Math.random() * pickPool.length)];
  squadState[player][side][roundIndex] = newOp;

  updatePlayerCardDOM(player);
}

// Reroll all 3 rounds for player's side (must not collide with any other active player on board on that side)
function rerollPlayerSide(player, side) {
  if (!squadState[player]) return;
  const pool = getPlayerPool(player, side);
  const currentOps = squadState[player][side] || [];

  // Operators used by other active players on board
  const otherAssigned = new Set();
  const active = getActiveMembers();
  for (const p of active) {
    if (
      p.toLowerCase() !== player.toLowerCase() &&
      squadState[p] &&
      Array.isArray(squadState[p][side])
    ) {
      for (const op of squadState[p][side]) {
        if (op) otherAssigned.add(op);
      }
    }
  }

  const available = pool.filter((op) => !otherAssigned.has(op));
  const newOps = [];
  const chosenSet = new Set();

  for (let r = 0; r < 3; r++) {
    let candidates = available.filter((op) => !chosenSet.has(op));
    if (candidates.length === 0 && pool.length < 3) {
      candidates = available;
    }
    if (candidates.length === 0) {
      candidates = pool.filter((op) => !chosenSet.has(op));
    }
    if (candidates.length === 0) {
      candidates = [...pool];
    }

    // Prefer operators not in current 3 rounds if sufficient candidates
    const currentOp = currentOps[r];
    const diffCandidates = candidates.filter((op) => !currentOps.includes(op));
    const pickPool = diffCandidates.length > 0 ? diffCandidates : candidates;

    const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
    newOps.push(chosen);
    chosenSet.add(chosen);
  }

  squadState[player][side] = newOps;
  updatePlayerCardDOM(player);
}

// Change all active players across all 3 rounds globally
function changeAllActive() {
  const active = getActiveMembers();
  randomizeSquadRounds(currentSquad, active);
  updateAllCardsDOM();
}

// Update DOM elements for a specific player's card
function updatePlayerCardDOM(playerName) {
  if (!playerName || !currentSquad) return;
  const index = currentSquad.findIndex(
    (m) => m.toLowerCase() === playerName.toLowerCase()
  );
  if (index === -1) return;

  const playerState = squadState[playerName];
  if (!playerState) return;

  // Update Attacker slots (0, 1, 2)
  for (let r = 0; r < 3; r++) {
    const opSrc = playerState.attackers[r];
    const opName = extractName(opSrc);

    const img = document.getElementById(`randomAttacker-${index}-${r}`);
    const nameEl = document.getElementById(`attackerName-${index}-${r}`);

    if (img) {
      img.src = opSrc;
      if (img.dataset) img.dataset.src = opSrc;
      img.alt = opName;
    }
    if (nameEl) {
      nameEl.textContent = opName;
    }
  }

  // Update Defender slots (0, 1, 2)
  for (let r = 0; r < 3; r++) {
    const opSrc = playerState.defenders[r];
    const opName = extractName(opSrc);

    const img = document.getElementById(`randomDefender-${index}-${r}`);
    const nameEl = document.getElementById(`defenderName-${index}-${r}`);

    if (img) {
      img.src = opSrc;
      if (img.dataset) img.dataset.src = opSrc;
      img.alt = opName;
    }
    if (nameEl) {
      nameEl.textContent = opName;
    }
  }

  // Backward compatibility with test harnesses and single-round IDs
  const legacyAttImg = document.getElementById(`randomAttacker-${index}`);
  if (legacyAttImg) {
    legacyAttImg.src = playerState.attackers[0];
    if (legacyAttImg.dataset) legacyAttImg.dataset.src = playerState.attackers[0];
  }
  const legacyAttName = document.getElementById(`attackerName-${index}`);
  if (legacyAttName) {
    legacyAttName.textContent = extractName(playerState.attackers[0]);
  }

  const legacyDefImg = document.getElementById(`randomDefender-${index}`);
  if (legacyDefImg) {
    legacyDefImg.src = playerState.defenders[0];
    if (legacyDefImg.dataset) legacyDefImg.dataset.src = playerState.defenders[0];
  }
  const legacyDefName = document.getElementById(`defenderName-${index}`);
  if (legacyDefName) {
    legacyDefName.textContent = extractName(playerState.defenders[0]);
  }
}

// Update DOM elements for all players
function updateAllCardsDOM() {
  currentSquad.forEach((member) => {
    updatePlayerCardDOM(member);
  });
}

// Set round filter: "all", 1, 2, 3
function setRoundFilter(round) {
  currentRoundFilter = String(round);

  if (typeof document === "undefined") return;

  const container = document.getElementById("squadContainer");
  if (container) {
    container.setAttribute("data-round-filter", currentRoundFilter);
  }

  // Update filter pill buttons
  if (typeof document.querySelectorAll === "function") {
    const buttons = document.querySelectorAll(".round-filter-btn");
    buttons.forEach((btn) => {
      if (btn.dataset && btn.dataset.round === currentRoundFilter) {
        btn.classList.add("active");
      } else if (btn.classList) {
        btn.classList.remove("active");
      }
    });

    // Highlight/dim round slots
    const allSlots = document.querySelectorAll(".round-slot");
    allSlots.forEach((slot) => {
      if (!slot.classList) return;
      if (currentRoundFilter === "all") {
        slot.classList.remove("highlighted", "dimmed");
      } else if (slot.dataset && slot.dataset.round === currentRoundFilter) {
        slot.classList.add("highlighted");
        slot.classList.remove("dimmed");
      } else {
        slot.classList.remove("highlighted");
        slot.classList.add("dimmed");
      }
    });
  }
}

// Backward compatibility legacy helpers
function assignUniqueOperator(imgId, nameId, pool, playerName, side) {
  if (!pool || pool.length === 0) return;
  const img = document.getElementById(imgId);
  const nameEl = document.getElementById(nameId);
  if (!img || !nameEl) return;

  let playerAllowed = pool;
  if (playerName) {
    const roster = getPlayerRoster(playerName);
    playerAllowed = side && side.startsWith("def") ? roster.defenders : roster.attackers;
  }
  let candidates = pool.filter((op) => playerAllowed.includes(op));
  if (candidates.length === 0) candidates = pool;

  const currentSrc = img.dataset ? img.dataset.src : null;
  const diffCandidates =
    currentSrc && candidates.length > 1
      ? candidates.filter((op) => op !== currentSrc)
      : candidates;
  const pickPool = diffCandidates.length > 0 ? diffCandidates : candidates;

  const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
  const poolIndex = pool.indexOf(chosen);
  if (poolIndex !== -1) pool.splice(poolIndex, 1);

  img.src = chosen;
  if (img.dataset) img.dataset.src = chosen;
  nameEl.textContent = extractName(chosen);
}

function putBackOperator(imgId, pool) {
  const img = document.getElementById(imgId);
  if (!img) return;
  const src = img.dataset ? img.dataset.src : img.src;
  if (src && !pool.includes(src)) pool.push(src);
}

// Function to load squad from JSON file
function loadSquad(squadFile) {
  return fetch(squadFile)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then((data) => {
      currentSquad = data.squad;
      renderSquad();
    })
    .catch((error) => {
      console.error("Error loading squad:", error);
      alert(`Error loading squad: ${error.message}`);
    });
}

// Modal state & management
let modalPlayer = null;
let modalActiveTab = "attackers";
let tempRoster = { attackers: [], defenders: [] };

function updateModalCounts() {
  const attCountEl = document.getElementById("countAttackers");
  if (attCountEl) attCountEl.textContent = tempRoster.attackers.length;

  const defCountEl = document.getElementById("countDefenders");
  if (defCountEl) defCountEl.textContent = tempRoster.defenders.length;

  const totalBadge = document.getElementById("modalRosterCount");
  if (totalBadge) {
    const total = tempRoster.attackers.length + tempRoster.defenders.length;
    totalBadge.textContent = `${total} / 78 Active`;
  }
}

function renderModalGrid() {
  updateModalCounts();

  const grid = document.getElementById("operatorGrid");
  if (!grid) return;
  grid.innerHTML = "";

  if (modalActiveTab === "defenders") {
    grid.classList.add("defender-grid");
  } else {
    grid.classList.remove("defender-grid");
  }

  const currentList = modalActiveTab === "attackers" ? attackers : defenders;
  const currentSet = new Set(tempRoster[modalActiveTab]);

  currentList.forEach((opSrc) => {
    const isSelected = currentSet.has(opSrc);
    const opName = extractName(opSrc);

    const item = document.createElement("div");
    item.className = `op-grid-item ${isSelected ? "selected" : ""}`;
    if (isSelected && modalActiveTab === "defenders") {
      item.classList.add("defender-selected");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "op-checkbox";
    checkbox.checked = isSelected;

    const img = document.createElement("img");
    img.src = opSrc;
    img.alt = opName;
    img.className = "op-grid-img";

    const nameSpan = document.createElement("span");
    nameSpan.className = "op-grid-name";
    nameSpan.textContent = opName;

    const label = document.createElement("label");
    label.className = "op-grid-label";

    const chkContainer = document.createElement("div");
    chkContainer.className = "op-checkbox-container";
    chkContainer.appendChild(checkbox);

    label.appendChild(chkContainer);
    label.appendChild(img);
    label.appendChild(nameSpan);
    item.appendChild(label);

    const toggleOp = (checkState) => {
      if (checkState) {
        if (!tempRoster[modalActiveTab].includes(opSrc)) {
          tempRoster[modalActiveTab].push(opSrc);
        }
        item.classList.add("selected");
        if (modalActiveTab === "defenders") {
          item.classList.add("defender-selected");
        }
      } else {
        tempRoster[modalActiveTab] = tempRoster[modalActiveTab].filter((s) => s !== opSrc);
        item.classList.remove("selected");
        item.classList.remove("defender-selected");
      }
      checkbox.checked = checkState;
      updateModalCounts();
    };

    checkbox.addEventListener("change", (e) => {
      toggleOp(e.target.checked);
    });

    item.addEventListener("click", (e) => {
      if (e.target === checkbox) return;
      e.preventDefault();
      toggleOp(!checkbox.checked);
    });

    grid.appendChild(item);
  });
}

function openRosterModal(playerName) {
  modalPlayer = playerName;
  modalActiveTab = "attackers";
  const current = getPlayerRoster(playerName);
  tempRoster = {
    attackers: [...current.attackers],
    defenders: [...current.defenders],
  };

  const nameEl = document.getElementById("modalPlayerName");
  if (nameEl) nameEl.textContent = `${playerName} - Operator Pool`;

  const tabAtt = document.getElementById("tabAttackers");
  const tabDef = document.getElementById("tabDefenders");
  if (tabAtt) tabAtt.classList.add("active");
  if (tabDef) tabDef.classList.remove("active");

  renderModalGrid();

  const modal = document.getElementById("rosterModal");
  if (modal) modal.classList.remove("hidden");
}

function closeRosterModal() {
  const modal = document.getElementById("rosterModal");
  if (modal) modal.classList.add("hidden");
  modalPlayer = null;
}

function initModal() {
  document.getElementById("modalCloseBtn")?.addEventListener("click", closeRosterModal);
  document.getElementById("modalCancelBtn")?.addEventListener("click", closeRosterModal);

  document.getElementById("rosterModal")?.addEventListener("click", (e) => {
    if (e.target && e.target.id === "rosterModal") {
      closeRosterModal();
    }
  });

  document.getElementById("tabAttackers")?.addEventListener("click", () => {
    if (modalActiveTab === "attackers") return;
    modalActiveTab = "attackers";
    document.getElementById("tabAttackers")?.classList.add("active");
    document.getElementById("tabDefenders")?.classList.remove("active");
    renderModalGrid();
  });

  document.getElementById("tabDefenders")?.addEventListener("click", () => {
    if (modalActiveTab === "defenders") return;
    modalActiveTab = "defenders";
    document.getElementById("tabDefenders")?.classList.add("active");
    document.getElementById("tabAttackers")?.classList.remove("active");
    renderModalGrid();
  });

  document.getElementById("modalSelectAllBtn")?.addEventListener("click", () => {
    const list = modalActiveTab === "attackers" ? attackers : defenders;
    tempRoster[modalActiveTab] = [...list];
    renderModalGrid();
  });

  document.getElementById("modalDeselectAllBtn")?.addEventListener("click", () => {
    tempRoster[modalActiveTab] = [];
    renderModalGrid();
  });

  document.getElementById("modalResetBtn")?.addEventListener("click", () => {
    if (!modalPlayer) return;
    const defaultKey = Object.keys(DEFAULT_PLAYER_ROSTERS).find(
      (k) => k.toLowerCase() === modalPlayer.toLowerCase()
    );
    const defPreset = defaultKey
      ? DEFAULT_PLAYER_ROSTERS[defaultKey]
      : { attackers: [...attackers], defenders: [...defenders] };

    tempRoster = {
      attackers: [...defPreset.attackers],
      defenders: [...defPreset.defenders],
    };
    renderModalGrid();
  });

  document.getElementById("modalSaveBtn")?.addEventListener("click", () => {
    if (!modalPlayer) return;
    savePlayerRoster(modalPlayer, tempRoster);

    // If modal player is in current squad, check if assigned operators are still in pool
    if (squadState[modalPlayer]) {
      ["attackers", "defenders"].forEach((side) => {
        const allowed = tempRoster[side];
        const currentOps = squadState[modalPlayer][side] || [];
        const hasDisallowed = currentOps.some((op) => op && !allowed.includes(op));
        if (hasDisallowed) {
          rerollPlayerSide(modalPlayer, side);
        }
      });
    }

    closeRosterModal();
  });

  if (typeof window !== "undefined") {
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeRosterModal();
      }
    });
  }
}

// Function to render the squad
function renderSquad() {
  const container = document.getElementById("squadContainer");
  if (!container) return;
  container.innerHTML = "";

  // Reset operator pools
  availableAttackers = [...attackers];
  availableDefenders = [...defenders];

  // Determine active members
  const activeMembers = currentSquad.filter(
    (member) => !squadState[member] || squadState[member].active !== false
  );

  // Randomize all 3 rounds globally without replacement
  randomizeSquadRounds(currentSquad, activeMembers);

  currentSquad.forEach((member, index) => {
    const isMemberActive = squadState[member]?.active !== false;

    const card = document.createElement("div");
    card.className = `card ${isMemberActive ? "" : "card-inactive"}`;
    card.id = `playerCard-${index}`;
    card.dataset.player = member;

    const attOps = squadState[member]?.attackers || ["", "", ""];
    const defOps = squadState[member]?.defenders || ["", "", ""];

    card.innerHTML = `
      <div class="card-top-bar">
        <div class="toggle-container">
          <label class="switch" for="switch-${index}">
            <input type="checkbox" id="switch-${index}" ${isMemberActive ? "checked" : ""} aria-label="Include ${member} in randomizer">
            <span class="slider round"></span>
          </label>
          <span class="toggle-label">Active</span>
        </div>
        <button id="poolBtn-${index}" class="pool-btn" type="button" title="Configure Operator Pool for ${member}">⚙️ Pool</button>
      </div>
      <div class="card-header">
        <h2 class="player-name">${member}</h2>
      </div>
      <div class="card-inactive-notice">Player excluded from randomizer</div>
      <div class="card-content">
        <!-- Attackers Section -->
        <div class="operator-section attacker">
          <div class="section-header">
            <div class="badge attacker-badge">Attackers</div>
            <button id="attackerBtn-${index}" class="section-reroll-btn" type="button" title="Reroll all 3 attacker rounds">
              🔄 Reroll Attack
            </button>
          </div>
          <div class="rounds-container">
            ${[0, 1, 2]
              .map(
                (r) => `
              <div class="round-slot round-slot-${r + 1}" data-round="${r + 1}">
                <span class="round-pill r${r + 1}-pill">R${r + 1}</span>
                <img id="randomAttacker-${index}-${r}" class="round-op-img" src="${attOps[r]}" data-src="${attOps[r]}" alt="${extractName(attOps[r])}" />
                <span id="attackerName-${index}-${r}" class="round-op-name">${extractName(attOps[r])}</span>
                <button id="rerollAttRound-${index}-${r}" class="round-reroll-btn" type="button" title="Reroll Attacker Round ${r + 1}">🔄</button>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
        <!-- Defenders Section -->
        <div class="operator-section defender">
          <div class="section-header">
            <div class="badge defender-badge">Defenders</div>
            <button id="defenderBtn-${index}" class="section-reroll-btn" type="button" title="Reroll all 3 defender rounds">
              🔄 Reroll Defense
            </button>
          </div>
          <div class="rounds-container">
            ${[0, 1, 2]
              .map(
                (r) => `
              <div class="round-slot round-slot-${r + 1}" data-round="${r + 1}">
                <span class="round-pill r${r + 1}-pill">R${r + 1}</span>
                <img id="randomDefender-${index}-${r}" class="round-op-img" src="${defOps[r]}" data-src="${defOps[r]}" alt="${extractName(defOps[r])}" />
                <span id="defenderName-${index}-${r}" class="round-op-name">${extractName(defOps[r])}</span>
                <button id="rerollDefRound-${index}-${r}" class="round-reroll-btn" type="button" title="Reroll Defender Round ${r + 1}">🔄</button>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    container.appendChild(card);

    // Sync legacy elements for test harnesses
    updatePlayerCardDOM(member);

    // Event listeners
    const switchInput = document.getElementById(`switch-${index}`);
    if (switchInput) {
      switchInput.checked = isMemberActive;
    }
    switchInput?.addEventListener("change", function () {
      if (this.checked) {
        squadState[member].active = true;
        card.classList.remove("card-inactive");
        rerollPlayerSide(member, "attackers");
        rerollPlayerSide(member, "defenders");
      } else {
        squadState[member].active = false;
        card.classList.add("card-inactive");
      }
    });

    document.getElementById(`poolBtn-${index}`)?.addEventListener("click", () => {
      openRosterModal(member);
    });

    document.getElementById(`attackerBtn-${index}`)?.addEventListener("click", () => {
      if (squadState[member]?.active !== false) {
        rerollPlayerSide(member, "attackers");
      }
    });

    document.getElementById(`defenderBtn-${index}`)?.addEventListener("click", () => {
      if (squadState[member]?.active !== false) {
        rerollPlayerSide(member, "defenders");
      }
    });

    for (let r = 0; r < 3; r++) {
      document
        .getElementById(`rerollAttRound-${index}-${r}`)
        ?.addEventListener("click", () => {
          if (squadState[member]?.active !== false) {
            rerollPlayerRound(member, "attackers", r);
          }
        });

      document
        .getElementById(`rerollDefRound-${index}-${r}`)
        ?.addEventListener("click", () => {
          if (squadState[member]?.active !== false) {
            rerollPlayerRound(member, "defenders", r);
          }
        });
    }
  });

  // Apply current round filter
  setRoundFilter(currentRoundFilter);
}

// Initialize application
if (typeof window !== "undefined") {
  window.addEventListener("DOMContentLoaded", () => {
    const squadSelector = document.getElementById("squadSelector");
    if (squadSelector) {
      squadSelector.value = "squad.json";
      squadSelector.addEventListener("change", function () {
        loadSquad(this.value);
      });
    }

    // Round filter buttons
    const filterButtons = document.querySelectorAll(".round-filter-btn");
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setRoundFilter(btn.dataset.round);
      });
    });

    // Randomize all button
    document.getElementById("changeAllBtn")?.addEventListener("click", () => {
      changeAllActive();
    });

    // Load initial squad
    loadSquad("squad.json");

    // Initialize modal listeners
    initModal();
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    attackers,
    defenders,
    extractName,
    DEFAULT_PLAYER_ROSTERS,
    getPlayerRoster,
    getPlayerPool,
    savePlayerRoster,
    squadState,
    randomizeSquadRounds,
    rerollPlayerSide,
    rerollPlayerRound,
    changeAllActive,
    setRoundFilter,
    renderSquad,
    loadSquad,
    assignUniqueOperator,
    putBackOperator,
  };
}
