"use client";

import type { GameState } from "@/lib/types";
import { UPGRADES } from "@/lib/gameData";
import { buyUpgrade, getUpgradeCost, saveState } from "@/lib/gameState";

interface Props {
  state: GameState;
  setState: (fn: (prev: GameState | null) => GameState | null) => void;
  showMsg: (msg: string) => void;
}

export function UpgradesPanel({ state, setState, showMsg }: Props) {
  const handleBuy = (upgradeId: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const result = buyUpgrade(prev, upgradeId);
      if (!result) {
        const level = prev.upgrades[upgradeId] ?? 0;
        const cost = getUpgradeCost(upgradeId, level);
        showMsg(`Need ${cost} gold!`);
        return prev;
      }
      saveState(result);
      showMsg(`Upgraded!`);
      return result;
    });
  };

  return (
    <div className="grid gap-3">
      <h2 className="text-lg font-semibold text-gray-300">Camp Upgrades</h2>
      {UPGRADES.map((upg) => {
        const level = state.upgrades[upg.id] ?? 0;
        const cost = getUpgradeCost(upg.id, level);
        const canAfford = state.gold >= cost;
        return (
          <div key={upg.id} className="card flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-200">{upg.name}</div>
              <div className="text-xs text-gray-500">{upg.description}</div>
              <div className="text-xs text-gold-400/70 mt-0.5">Level {level}</div>
              <div className="progress-bar mt-1.5">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.min(100, (state.gold / cost) * 100)}%` }}
                />
              </div>
            </div>
            <button
              onClick={() => handleBuy(upg.id)}
              disabled={!canAfford}
              className="btn-gold shrink-0"
            >
              {cost} 💰
            </button>
          </div>
        );
      })}
    </div>
  );
}
