import type { GameState, Zone, UpgradeDef, WorkerDef, LootItem, PrestigeUpgradeDef } from "./types";

// ---- Constants ----

export const SAVE_KEY = "dungeon-empire-save";

export const INITIAL_STATE: GameState = {
  gold: 0,
  totalGoldEarned: 0,
  goldPerClick: 1,
  goldPerSecond: 0,
  attackPower: 5,
  defense: 1,
  hp: 20,
  maxHp: 20,
  currentZone: 0,
  upgrades: {},
  workers: {},
  inventory: [],
  eventLog: [],
  monstersKilled: 0,
  lastSaveTime: Date.now(),
  prestigeCurrency: 0,
  prestigeMultiplier: 1,
  prestigeUpgrades: {},
};

// ---- Upgrades ----

export const UPGRADES: UpgradeDef[] = [
  { id: "pickaxe", name: "Better Pickaxe", description: "+1 gold per click", baseCost: 10, costMultiplier: 1.5, gpcBonus: 1, gpsBonus: 0 },
  { id: "cart", name: "Mining Cart", description: "+2 gold per click", baseCost: 50, costMultiplier: 1.6, gpcBonus: 2, gpsBonus: 0 },
  { id: "drill", name: "Dwarven Drill", description: "+5 gold per click", baseCost: 200, costMultiplier: 1.7, gpcBonus: 5, gpsBonus: 0 },
  { id: "campfire", name: "Camp Fire", description: "+0.5 gold/sec", baseCost: 25, costMultiplier: 1.5, gpcBonus: 0, gpsBonus: 0.5 },
  { id: "market", name: "Trading Post", description: "+2 gold/sec", baseCost: 120, costMultiplier: 1.6, gpcBonus: 0, gpsBonus: 2 },
  { id: "treasury", name: "Royal Treasury", description: "+5 gold/sec", baseCost: 500, costMultiplier: 1.7, gpcBonus: 0, gpsBonus: 5 },
];

// ---- Workers ----

export const WORKERS: WorkerDef[] = [
  { id: "gatherer", name: "Gatherer", description: "+1 gold/sec", baseCost: 25, costMultiplier: 1.5, gpsBonus: 1, atkBonus: 0, defBonus: 0 },
  { id: "guard", name: "Guard", description: "+2 atk, +2 def", baseCost: 40, costMultiplier: 1.5, gpsBonus: 0, atkBonus: 2, defBonus: 2 },
  { id: "scout", name: "Scout", description: "+3 gold/sec, +1 atk", baseCost: 80, costMultiplier: 1.6, gpsBonus: 3, atkBonus: 1, defBonus: 0 },
  { id: "knight", name: "Knight", description: "+5 atk, +5 def", baseCost: 200, costMultiplier: 1.7, gpsBonus: 0, atkBonus: 5, defBonus: 5 },
  { id: "merchant", name: "Merchant", description: "+8 gold/sec", baseCost: 350, costMultiplier: 1.7, gpsBonus: 8, atkBonus: 0, defBonus: 0 },
];

// ---- Prestige Upgrades (bought with prestige currency, persist across resets) ----

export const PRESTIGE_THRESHOLD = 1_000_000; // lifetime gold needed for first prestige point

export const PRESTIGE_UPGRADES: PrestigeUpgradeDef[] = [
  { id: "legacy_wealth", name: "Legacy Wealth", description: "Start each run with bonus gold", baseCost: 1, costMultiplier: 1.5, effect: "+100 starting gold/level" },
  { id: "ancient_knowledge", name: "Ancient Knowledge", description: "Boost all gold production", baseCost: 2, costMultiplier: 1.6, effect: "+25% global GPS/level" },
  { id: "warrior_legacy", name: "Warrior's Legacy", description: "Permanent attack power", baseCost: 2, costMultiplier: 1.6, effect: "+3 base ATK/level" },
  { id: "fortified_soul", name: "Fortified Soul", description: "Permanent max HP increase", baseCost: 1, costMultiplier: 1.5, effect: "+10 max HP/level" },
  { id: "treasure_sense", name: "Treasure Sense", description: "Better loot drop rates", baseCost: 3, costMultiplier: 1.7, effect: "+10% loot chance/level" },
  { id: "quick_start", name: "Quick Start", description: "Automation from the beginning", baseCost: 3, costMultiplier: 1.7, effect: "+0.5 base GPS/level" },
];

// ---- Zones ----

export const ZONES: Zone[] = [
  {
    id: 0, name: "Dark Forest", description: "Spiders and wolves lurk in the shadows.", unlockCost: 0,
    monsters: [
      { name: "Giant Spider", hp: 8, attack: 2, goldDrop: 5, lootTable: [{ itemId: "spider_fang", chance: 0.3 }] },
      { name: "Timber Wolf", hp: 12, attack: 3, goldDrop: 8, lootTable: [{ itemId: "wolf_pelt", chance: 0.25 }] },
      { name: "Forest Goblin", hp: 15, attack: 4, goldDrop: 12, lootTable: [{ itemId: "goblin_ear", chance: 0.2 }] },
    ],
  },
  {
    id: 1, name: "Goblin Caves", description: "Twisting tunnels filled with goblin raiders.", unlockCost: 50,
    monsters: [
      { name: "Goblin Raider", hp: 20, attack: 5, goldDrop: 20, lootTable: [{ itemId: "rusty_sword", chance: 0.2 }] },
      { name: "Cave Troll", hp: 35, attack: 8, goldDrop: 35, lootTable: [{ itemId: "troll_hide", chance: 0.15 }] },
      { name: "Goblin Shaman", hp: 25, attack: 10, goldDrop: 40, lootTable: [{ itemId: "magic_totem", chance: 0.1 }] },
    ],
  },
  {
    id: 2, name: "Undead Crypt", description: "Restless spirits haunt these ancient halls.", unlockCost: 200,
    monsters: [
      { name: "Skeleton Warrior", hp: 40, attack: 10, goldDrop: 40, lootTable: [{ itemId: "bone_shield", chance: 0.15 }] },
      { name: "Wraith", hp: 30, attack: 15, goldDrop: 50, lootTable: [{ itemId: "soul_essence", chance: 0.12 }] },
      { name: "Lich", hp: 60, attack: 18, goldDrop: 80, lootTable: [{ itemId: "phylactery_shard", chance: 0.08 }] },
    ],
  },
  {
    id: 3, name: "Dragon's Lair", description: "The mountain trembles. Fire and gold await.", unlockCost: 800,
    monsters: [
      { name: "Fire Drake", hp: 80, attack: 20, goldDrop: 100, lootTable: [{ itemId: "drake_scale", chance: 0.12 }] },
      { name: "Elder Wyrm", hp: 120, attack: 28, goldDrop: 200, lootTable: [{ itemId: "wyrm_fang", chance: 0.08 }] },
      { name: "Ancient Dragon", hp: 200, attack: 35, goldDrop: 500, lootTable: [{ itemId: "dragon_heart", chance: 0.05 }] },
    ],
  },
];

// ---- Loot Table ----

export const ALL_LOOT: Record<string, LootItem> = {
  spider_fang:   { id: "spider_fang", name: "Spider Fang", rarity: "common", effect: "+1 ATK", atkBonus: 1, defBonus: 0, gpsBonus: 0 },
  wolf_pelt:     { id: "wolf_pelt", name: "Wolf Pelt", rarity: "common", effect: "+1 DEF", atkBonus: 0, defBonus: 1, gpsBonus: 0 },
  goblin_ear:    { id: "goblin_ear", name: "Goblin Ear", rarity: "common", effect: "+0.5 GPS", atkBonus: 0, defBonus: 0, gpsBonus: 0.5 },
  rusty_sword:   { id: "rusty_sword", name: "Rusty Sword", rarity: "uncommon", effect: "+3 ATK", atkBonus: 3, defBonus: 0, gpsBonus: 0 },
  troll_hide:    { id: "troll_hide", name: "Troll Hide", rarity: "uncommon", effect: "+3 DEF", atkBonus: 0, defBonus: 3, gpsBonus: 0 },
  magic_totem:   { id: "magic_totem", name: "Magic Totem", rarity: "uncommon", effect: "+2 GPS", atkBonus: 0, defBonus: 0, gpsBonus: 2 },
  bone_shield:   { id: "bone_shield", name: "Bone Shield", rarity: "rare", effect: "+5 DEF", atkBonus: 0, defBonus: 5, gpsBonus: 0 },
  soul_essence:  { id: "soul_essence", name: "Soul Essence", rarity: "rare", effect: "+5 ATK", atkBonus: 5, defBonus: 0, gpsBonus: 0 },
  phylactery_shard: { id: "phylactery_shard", name: "Phylactery Shard", rarity: "epic", effect: "+8 ATK, +3 GPS", atkBonus: 8, defBonus: 0, gpsBonus: 3 },
  drake_scale:   { id: "drake_scale", name: "Drake Scale", rarity: "epic", effect: "+8 DEF", atkBonus: 0, defBonus: 8, gpsBonus: 0 },
  wyrm_fang:     { id: "wyrm_fang", name: "Wyrm Fang", rarity: "epic", effect: "+10 ATK", atkBonus: 10, defBonus: 0, gpsBonus: 0 },
  dragon_heart:  { id: "dragon_heart", name: "Dragon Heart", rarity: "legendary", effect: "+15 ATK, +10 DEF, +5 GPS", atkBonus: 15, defBonus: 10, gpsBonus: 5 },
};

// ---- Rarity Colors ----

export const RARITY_COLORS: Record<string, string> = {
  common: "text-gray-400",
  uncommon: "text-green-400",
  rare: "text-blue-400",
  epic: "text-purple-400",
  legendary: "text-orange-400",
};

export const RARITY_BG: Record<string, string> = {
  common: "bg-gray-800 border-gray-600",
  uncommon: "bg-green-900/40 border-green-700",
  rare: "bg-blue-900/40 border-blue-700",
  epic: "bg-purple-900/40 border-purple-700",
  legendary: "bg-orange-900/40 border-orange-600",
};
