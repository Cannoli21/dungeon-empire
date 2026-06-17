"use client";

import { useState } from "react";
import type { GameState } from "@/lib/types";
import {
  calcPrestigeGain, canPrestige, doPrestige,
  buyPrestigeUpgrade, getPrestigeUpgradeCost,
  getPrestigeMultiplier, getMaxHp,
} from "@/lib/gameState";
import { PRESTIGE_UPGRADES, PRESTIGE_THRESHOLD } from "@/lib/gameData";

interface Props {
  state: GameState;
  setState: (fn: (prev: GameState | null) => GameState | null) => void;
  showMsg: (msg: string) => void;
}

export function PrestigePanel({ state, setState, showMsg }: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const prestigeGain = calcPrestigeGain(state);
  const netGain = prestigeGain - state.prestigeCurrency;
  const canAscend = canPrestige(state);
  const mult = getPrestigeMultiplier(state);

  const handlePrestige = () => {
    if (!confirmOpen) {
      setConfirmOpen(true);
      return;
    }
    setState((prev) => {
      if (!prev) return prev;
      const result = doPrestige(prev);
      if (!result) return prev;
      showMsg(`Ascended! Gained ${netGain} Prestige.`);
      setConfirmOpen(false);
      return result;
    });
  };

  const handleBuyPrestigeUpgrade = (id: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const result = buyPrestigeUpgrade(prev, id);
      if (!result) {
        const level = prev.prestigeUpgrades[id] ?? 0;
        const cost = getPrestigeUpgradeCost(id, level);
        showMsg(`Need ${cost} Prestige!`);
        return prev;
      }
      showMsg(`Upgraded!`);
      return result;
    });
  };

  return (
    <div className="grid gap-3">
      {/* Prestige Overview */}
      <div className="card border-purple-700/50 bg-gradient-to-b from-purple-900/20 to-dungeon-800">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-purple-300">🌟 Prestige</h2>
          <div className="text-purple-400 font-bold text-lg">
            {state.prestigeCurrency} ⭐
          </div>
        </div>
        <div className="text-xs text-gray-400 mb-3">
          Reset your empire for permanent power. Prestige currency and upgrades persist forever.
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 mb-3">
          <div>Multiplier: <span className="text-purple-300 font-bold">{mult.toFixed(2)}x</span></div>
          <div>Lifetime gold: <span className="text-gold-400">{Math.floor(state.totalGoldEarned).toLocaleString()}</span></div>
        </div>

        {/* Prestige Preview & Button */}
        <div className="bg-dungeon-900/50 rounded-lg p-3 mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-300">Next ascension:</span>
            <span className="text-purple-400 font-bold text-lg">+{netGain} ⭐</span>
          </div>
          <div className="text-xs text-gray-500 mb-3">
            {netGain <= 0
              ? `Earn ${(1_000_000).toLocaleString()} lifetime gold to gain your first prestige point.`
              : `Ascending will grant ${netGain} prestige ${netGain === 1 ? "point" : "points"} (total: ${prestigeGain}).`}
          </div>

          {confirmOpen && (
            <div className="bg-red-900/30 border border-red-700/50 rounded-lg p-2 mb-2 text-xs text-red-300">
              ⚠️ This resets: gold, upgrades, workers, inventory, zones, monsters killed, HP.<br />
              Kept: prestige currency, prestige upgrades, event log.<br />
              <span className="text-purple-300">New multiplier: {(1 + (prestigeGain * 0.10) + ((state.prestigeUpgrades["ancient_knowledge"] ?? 0) * 0.25)).toFixed(2)}x</span>
            </div>
          )}

          <button
            onClick={handlePrestige}
            disabled={!canAscend}
            className={`w-full py-2.5 rounded-lg font-bold text-sm transition-all ${
              confirmOpen
                ? "bg-purple-600 hover:bg-purple-500 text-white animate-pulse"
                : canAscend
                ? "bg-purple-800 border border-purple-600 text-purple-200 hover:bg-purple-700"
                : "bg-dungeon-900 text-gray-700 cursor-not-allowed"
            }`}
          >
            {confirmOpen ? "⚠️ Click again to confirm ASCENSION" : canAscend ? "🌟 Ascend" : "Keep earning gold..."}
          </button>
          {confirmOpen && (
            <button
              onClick={() => setConfirmOpen(false)}
              className="w-full mt-1 py-1.5 rounded-lg text-xs text-gray-500 hover:text-gray-300"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Prestige Upgrade Shop */}
      <h3 className="text-md font-semibold text-gray-300 mt-2">Prestige Upgrades</h3>
      <div className="text-xs text-gray-500 -mt-2 mb-1">
        Spent prestige is still counted for your multiplier. Only unspent ⭐ decreases.
      </div>

      {PRESTIGE_UPGRADES.map((upg) => {
        const level = state.prestigeUpgrades[upg.id] ?? 0;
        const cost = getPrestigeUpgradeCost(upg.id, level);
        const canAfford = state.prestigeCurrency >= cost;
        return (
          <div key={upg.id} className="card flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-gray-200">{upg.name}</div>
              <div className="text-xs text-gray-500">{upg.description}</div>
              <div className="text-xs text-purple-400/70 mt-0.5">
                Level {level} · {upg.effect}
              </div>
            </div>
            <button
              onClick={() => handleBuyPrestigeUpgrade(upg.id)}
              disabled={!canAfford}
              className="btn shrink-0 bg-purple-800 border border-purple-600 text-purple-200
                         hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed
                         px-3 py-1.5 rounded-lg text-xs font-bold"
            >
              {cost} ⭐
            </button>
          </div>
        );
      })}

      {state.prestigeCurrency === 0 && (
        <div className="text-gray-600 text-center text-sm py-4">
          Earn your first prestige point by accumulating {Number(PRESTIGE_THRESHOLD).toLocaleString()} lifetime gold.
        </div>
      )}
    </div>
  );
}
