import type { GameEvent, LootItem } from "./types";
import { ALL_LOOT } from "./gameData";

// ---- Hardcoded Fallback Events ----

const FALLBACK_EVENTS: GameEvent[] = [
  {
    id: "evt_01", timestamp: 0, title: "A Mysterious Stranger",
    description: "A hooded figure approaches your campfire, offering a worn map in exchange for shelter.",
    effect: "Gain 25 gold", goldReward: 25,
  },
  {
    id: "evt_02", timestamp: 0, title: "Goblin Raid!",
    description: "A small band of goblins tries to steal your supplies, but your defenses hold them off.",
    effect: "Lose 10 gold, gain +2 DEF permanently", goldReward: -10,
  },
  {
    id: "evt_03", timestamp: 0, title: "Buried Treasure",
    description: "While digging near the old oak, your workers uncover a chest of ancient coins.",
    effect: "Gain 50 gold", goldReward: 50,
  },
  {
    id: "evt_04", timestamp: 0, title: "Traveling Merchant",
    description: "A merchant caravan passes through. You trade supplies and make a tidy profit.",
    effect: "Gain 35 gold", goldReward: 35,
  },
  {
    id: "evt_05", timestamp: 0, title: "Wild Beast Attack",
    description: "A wounded dire bear stumbles into camp. Your hunters manage to drive it off.",
    effect: "Lose 5 HP, gain bear pelt (common loot)",
  },
  {
    id: "evt_06", timestamp: 0, title: "Ancient Runes",
    description: "You discover glowing runes on a nearby cliff. They seem to pulse with power.",
    effect: "Gain +3 ATK permanently",
  },
  {
    id: "evt_07", timestamp: 0, title: "Friendly Sprite",
    description: "A tiny forest sprite takes a liking to your camp and blesses your gold stores.",
    effect: "Gain 15 gold, +1 gold/sec for 60 seconds",
  },
  {
    id: "evt_08", timestamp: 0, title: "Cave-In",
    description: "A section of the nearby mine collapses. Your workers scramble to clear it.",
    effect: "Lose 20 gold",
    goldReward: -20,
  },
  {
    id: "evt_09", timestamp: 0, title: "Royal Decree",
    description: "A messenger from the kingdom arrives with a decree: your camp is now an official outpost!",
    effect: "Gain 100 gold",
    goldReward: 100,
  },
  {
    id: "evt_10", timestamp: 0, title: "Full Moon",
    description: "Under the full moon, your camp feels stronger. Your weapons gleam with silver light.",
    effect: "Fully restore HP, +5 ATK for next battle",
  },
];

let fallbackIndex = 0;

export function getFallbackEvent(): GameEvent {
  const evt = { ...FALLBACK_EVENTS[fallbackIndex % FALLBACK_EVENTS.length] };
  evt.timestamp = Date.now();
  evt.id = `evt_fallback_${Date.now()}`;
  fallbackIndex++;
  return evt;
}

// ---- AI-Generated Events via API Route ----

export async function generateAIEvent(): Promise<GameEvent> {
  try {
    const res = await fetch("/api/events", { method: "POST" });
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();
    return {
      id: `evt_ai_${Date.now()}`,
      timestamp: Date.now(),
      title: data.title ?? "Unknown Event",
      description: data.description ?? "",
      effect: data.effect ?? "",
      goldReward: data.goldReward,
      lootItem: data.lootItem,
    };
  } catch {
    return getFallbackEvent();
  }
}
