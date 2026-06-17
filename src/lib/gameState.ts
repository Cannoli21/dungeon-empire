import type { GameState, BattleResult, LootItem, GameEvent } from "./types";
import { SAVE_KEY, INITIAL_STATE, ZONES, UPGRADES, WORKERS, ALL_LOOT, PRESTIGE_UPGRADES, PRESTIGE_THRESHOLD } from "./gameData";

// ---- Persistence ----

export function loadState(): GameState {
  if (typeof window === "undefined") return { ...INITIAL_STATE };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...INITIAL_STATE };
    const saved = JSON.parse(raw) as GameState;
    // Merge with initial state so new fields are populated
    return { ...INITIAL_STATE, ...saved };
  } catch {
    return { ...INITIAL_STATE };
  }
}

export function saveState(state: GameState): void {
  if (typeof window === "undefined") return;
  state.lastSaveTime = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

export function resetState(): GameState {
  const fresh = { ...INITIAL_STATE };
  saveState(fresh);
  return fresh;
}

// ---- Derived Stats ----

export function getUpgradeCost(upgradeId: string, level: number): number {
  const def = UPGRADES.find((u) => u.id === upgradeId);
  if (!def) return Infinity;
  return Math.floor(def.baseCost * Math.pow(def.costMultiplier, level));
}

export function getWorkerCost(workerId: string, count: number): number {
  const def = WORKERS.find((w) => w.id === workerId);
  if (!def) return Infinity;
  return Math.floor(def.baseCost * Math.pow(def.costMultiplier, count));
}

export function getPrestigeMultiplier(state: GameState): number {
  // Base from prestige currency: 10% per point
  let mult = 1 + (state.prestigeCurrency * 0.10);
  // Ancient Knowledge prestige upgrade: +25% per level
  const ak = state.prestigeUpgrades["ancient_knowledge"] ?? 0;
  mult += ak * 0.25;
  return mult;
}

export function getTotalGps(state: GameState): number {
  let gps = 0;
  // Quick Start prestige upgrade: base GPS
  const qs = state.prestigeUpgrades["quick_start"] ?? 0;
  gps += qs * 0.5;
  for (const u of UPGRADES) {
    gps += u.gpsBonus * (state.upgrades[u.id] ?? 0);
  }
  for (const w of WORKERS) {
    gps += w.gpsBonus * (state.workers[w.id] ?? 0);
  }
  for (const item of state.inventory) {
    gps += item.gpsBonus;
  }
  // Apply prestige multiplier
  gps *= getPrestigeMultiplier(state);
  return gps;
}

export function getTotalAtk(state: GameState): number {
  let atk = state.attackPower;
  // Warrior's Legacy prestige upgrade: +3 base ATK per level
  const wl = state.prestigeUpgrades["warrior_legacy"] ?? 0;
  atk += wl * 3;
  for (const w of WORKERS) {
    atk += w.atkBonus * (state.workers[w.id] ?? 0);
  }
  for (const item of state.inventory) {
    atk += item.atkBonus;
  }
  return atk;
}

export function getTotalDef(state: GameState): number {
  let def = state.defense;
  for (const w of WORKERS) {
    def += w.defBonus * (state.workers[w.id] ?? 0);
  }
  for (const item of state.inventory) {
    def += item.defBonus;
  }
  return def;
}

export function getMaxHp(state: GameState): number {
  // Fortified Soul prestige upgrade: +10 max HP per level
  const fs = state.prestigeUpgrades["fortified_soul"] ?? 0;
  return state.maxHp + fs * 10;
}

export function getUnlockedZones(state: GameState): number {
  let maxZone = 0;
  for (let i = 0; i < ZONES.length; i++) {
    if (state.totalGoldEarned >= ZONES[i].unlockCost) maxZone = i;
  }
  return maxZone;
}

// ---- Battle ----

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function battle(state: GameState): BattleResult {
  const zone = ZONES[state.currentZone];
  if (!zone) return { victory: false, monsterName: "???", goldEarned: 0, lootDropped: [], playerHpLost: 0, log: ["No monsters here."] };

  const monster = pickRandom(zone.monsters);
  const totalAtk = getTotalAtk(state);
  const totalDef = getTotalDef(state);

  // Simple turn-based: player hits, monster hits, repeat
  let monsterHp = monster.hp;
  let playerHp = state.hp;
  const log: string[] = [];
  let round = 0;

  while (monsterHp > 0 && playerHp > 0 && round < 50) {
    round++;
    // Player attacks
    const dmg = Math.max(1, totalAtk - Math.floor(Math.random() * 3));
    monsterHp -= dmg;
    log.push(`You deal ${dmg} damage.`);
    if (monsterHp <= 0) break;

    // Monster attacks
    const monsterDmg = Math.max(0, monster.attack - totalDef);
    playerHp -= monsterDmg;
    log.push(`${monster.name} deals ${monsterDmg} damage.`);
  }

  const victory = monsterHp <= 0;
  const playerHpLost = state.hp - Math.max(0, playerHp);

  const lootDropped: LootItem[] = [];
  if (victory) {
    // Roll for loot
    for (const entry of monster.lootTable) {
      if (Math.random() < entry.chance) {
        const lootItem = ALL_LOOT[entry.itemId];
        if (lootItem) lootDropped.push({ ...lootItem });
      }
    }
  }

  return {
    victory,
    monsterName: monster.name,
    goldEarned: victory ? monster.goldDrop : 0,
    lootDropped,
    playerHpLost,
    log,
  };
}

// ---- Helper to apply battle result to state ----

export function applyBattleResult(state: GameState, result: BattleResult): GameState {
  const next = { ...state };
  if (result.victory) {
    next.gold += result.goldEarned;
    next.totalGoldEarned += result.goldEarned;
    next.monstersKilled += 1;
    next.inventory = [...next.inventory, ...result.lootDropped];
  }
  next.hp = Math.max(0, state.hp - result.playerHpLost);
  // Auto-heal over time handled in tick
  return next;
}

// ---- Passive income tick ----

export function tick(state: GameState, elapsedSeconds: number): GameState {
  const next = { ...state };
  const gps = getTotalGps(next);
  const earned = gps * elapsedSeconds;
  next.gold += earned;
  next.totalGoldEarned += earned;
  // Passive HP regen: 0.5/sec
  next.hp = Math.min(next.maxHp, next.hp + elapsedSeconds * 0.5);
  return next;
}

// ---- Upgrade purchase ----

export function buyUpgrade(state: GameState, upgradeId: string): GameState | null {
  const def = UPGRADES.find((u) => u.id === upgradeId);
  if (!def) return null;
  const level = state.upgrades[upgradeId] ?? 0;
  const cost = getUpgradeCost(upgradeId, level);
  if (state.gold < cost) return null;
  const next = { ...state };
  next.gold -= cost;
  next.upgrades = { ...next.upgrades, [upgradeId]: level + 1 };
  next.goldPerClick += def.gpcBonus;
  return next;
}

// ---- Worker purchase ----

export function buyWorker(state: GameState, workerId: string): GameState | null {
  const def = WORKERS.find((w) => w.id === workerId);
  if (!def) return null;
  const count = state.workers[workerId] ?? 0;
  const cost = getWorkerCost(workerId, count);
  if (state.gold < cost) return null;
  const next = { ...state };
  next.gold -= cost;
  next.workers = { ...next.workers, [workerId]: count + 1 };
  return next;
}

// ---- Zone unlock ----

export function unlockZone(state: GameState, zoneId: number): GameState | null {
  const zone = ZONES[zoneId];
  if (!zone) return null;
  if (state.totalGoldEarned < zone.unlockCost) return null;
  if (zoneId <= getUnlockedZones(state)) {
    // Already unlocked — just switch
    const next = { ...state, currentZone: zoneId };
    return next;
  }
  return null;
}

export function switchZone(state: GameState, zoneId: number): GameState | null {
  if (zoneId > getUnlockedZones(state)) return null;
  return { ...state, currentZone: zoneId };
}

// ---- Prestige ----

export function calcPrestigeGain(state: GameState): number {
  if (state.totalGoldEarned < PRESTIGE_THRESHOLD) return 0;
  return Math.floor(Math.cbrt(state.totalGoldEarned / PRESTIGE_THRESHOLD));
}

export function canPrestige(state: GameState): boolean {
  return calcPrestigeGain(state) > state.prestigeCurrency;
}

export function doPrestige(state: GameState): GameState | null {
  const gained = calcPrestigeGain(state);
  const netGain = gained - state.prestigeCurrency;
  if (netGain <= 0) return null;

  // Build fresh state, preserving only prestige upgrades and currency
  const next: GameState = {
    ...INITIAL_STATE,
    prestigeCurrency: gained,
    prestigeUpgrades: { ...state.prestigeUpgrades },
    prestigeMultiplier: 1, // recalculated
    lastSaveTime: Date.now(),
    eventLog: [...state.eventLog],
  };

  // Legacy Wealth: starting gold
  const lw = next.prestigeUpgrades["legacy_wealth"] ?? 0;
  next.gold = lw * 100;

  // Treasure Sense: increased loot chance (handled in battle)
  // Fortified Soul: extra max HP (handled in getMaxHp)
  // Quick Start: base GPS (handled in getTotalGps)

  // Recalculate prestige multiplier
  next.prestigeMultiplier = 1 + (next.prestigeCurrency * 0.10);
  const ak = next.prestigeUpgrades["ancient_knowledge"] ?? 0;
  next.prestigeMultiplier += ak * 0.25;

  saveState(next);
  return next;
}

export function getPrestigeUpgradeCost(upgradeId: string, level: number): number {
  const def = PRESTIGE_UPGRADES.find((p) => p.id === upgradeId);
  if (!def) return Infinity;
  return Math.floor(def.baseCost * Math.pow(def.costMultiplier, level));
}

export function buyPrestigeUpgrade(state: GameState, upgradeId: string): GameState | null {
  const def = PRESTIGE_UPGRADES.find((p) => p.id === upgradeId);
  if (!def) return null;
  const level = state.prestigeUpgrades[upgradeId] ?? 0;
  const cost = getPrestigeUpgradeCost(upgradeId, level);
  if (state.prestigeCurrency < cost) return null;

  const next = { ...state };
  next.prestigeCurrency -= cost;
  next.prestigeUpgrades = { ...next.prestigeUpgrades, [upgradeId]: level + 1 };

  // Apply immediate effects
  if (upgradeId === "ancient_knowledge" || upgradeId === "quick_start") {
    // Recalculate multiplier — applied in getTotalGps/getPrestigeMultiplier
  }
  if (upgradeId === "warrior_legacy") {
    // Extra ATK — applied in getTotalAtk
  }
  if (upgradeId === "fortified_soul") {
    // Extra max HP — applied in getMaxHp
  }

  saveState(next);
  return next;
}
