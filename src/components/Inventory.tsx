"use client";

import type { GameState } from "@/lib/types";
import { RARITY_COLORS, RARITY_BG } from "@/lib/gameData";

interface Props {
  state: GameState;
}

export function InventoryPanel({ state }: Props) {
  return (
    <div className="grid gap-3">
      <h2 className="text-lg font-semibold text-gray-300">
        Inventory ({state.inventory.length} items)
      </h2>
      {state.inventory.length === 0 ? (
        <div className="text-gray-600 text-center py-8">
          No loot yet. Fight monsters to find treasure!
        </div>
      ) : (
        <div className="grid gap-2">
          {state.inventory.map((item, idx) => (
            <div
              key={`${item.id}_${idx}`}
              className={`card border-l-4 ${RARITY_BG[item.rarity] ?? "border-dungeon-600"} flex items-center gap-3`}
            >
              <div className="text-2xl">
                {item.rarity === "legendary" ? "👑" :
                 item.rarity === "epic" ? "💎" :
                 item.rarity === "rare" ? "🔮" :
                 item.rarity === "uncommon" ? "⚔️" : "🗡️"}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`font-semibold text-sm ${RARITY_COLORS[item.rarity] ?? "text-gray-400"}`}>
                  {item.name}
                </div>
                <div className="text-xs text-gray-500">{item.effect}</div>
              </div>
              <div className={`text-xs uppercase font-bold ${RARITY_COLORS[item.rarity] ?? "text-gray-400"}`}>
                {item.rarity}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
