// ---- Loot & Inventory ----

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export interface LootItem {
  id: string;
  name: string;
  rarity: Rarity;
  effect: string;
  atkBonus: number;
  defBonus: number;
  gpsBonus: number; // gold per second
}

// ---- Monsters & Zones ----

export interface Monster {
  name: string;
  hp: number;
  attack: number;
  goldDrop: number;
  lootTable: { itemId: string; chance: number }[];
}

export interface Zone {
  id: number;
  name: string;
  description: string;
  unlockCost: number;
  monsters: Monster[];
}

// ---- Upgrades ----

export interface UpgradeDef {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  gpcBonus: number;
  gpsBonus: number;
}

// ---- Workers ----

export interface WorkerDef {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  gpsBonus: number;
  atkBonus: number;
  defBonus: number;
}

// ---- Prestige ----

export interface PrestigeUpgradeDef {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  effect: string; // display string for what each level gives
}

// ---- AI Events ----

export interface GameEvent {
  id: string;
  timestamp: number;
  title: string;
  description: string;
  effect: string;
  goldReward?: number;
  lootItem?: LootItem;
}

// ---- Core Game State ----

export interface GameState {
  gold: number;
  totalGoldEarned: number;
  goldPerClick: number;
  goldPerSecond: number;
  attackPower: number;
  defense: number;
  hp: number;
  maxHp: number;
  currentZone: number;
  upgrades: Record<string, number>; // upgrade id -> level owned
  workers: Record<string, number>; // worker id -> count owned
  inventory: LootItem[];
  eventLog: GameEvent[];
  monstersKilled: number;
  lastSaveTime: number;
  prestigeCurrency: number;
  prestigeMultiplier: number;
  prestigeUpgrades: Record<string, number>; // prestige upgrade id -> level
}

// ---- Battle Result ----

export interface BattleResult {
  victory: boolean;
  monsterName: string;
  goldEarned: number;
  lootDropped: LootItem[];
  playerHpLost: number;
  log: string[];
}
