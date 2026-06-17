"use client";

import { useState } from "react";
import type { GameState, BattleResult } from "@/lib/types";
import { ZONES } from "@/lib/gameData";
import { battle, applyBattleResult, switchZone, saveState, getUnlockedZones } from "@/lib/gameState";

interface Props {
  state: GameState;
  setState: (fn: (prev: GameState | null) => GameState | null) => void;
  showMsg: (msg: string) => void;
}

export function MonsterPanel({ state, setState, showMsg }: Props) {
  const [battleResult, setBattleResult] = useState<BattleResult | null>(null);
  const [fighting, setFighting] = useState(false);
  const unlocked = getUnlockedZones(state);
  const zone = ZONES[state.currentZone];

  const handleFight = () => {
    if (state.hp <= 0) {
      showMsg("You need to heal first!");
      return;
    }
    setFighting(true);
    setBattleResult(null);

    // Small delay for dramatic effect
    setTimeout(() => {
      setState((prev) => {
        if (!prev) return prev;
        const result = battle(prev);
        setBattleResult(result);
        setFighting(false);
        const next = applyBattleResult(prev, result);
        saveState(next);
        if (result.victory) {
          showMsg(`Defeated ${result.monsterName}!`);
        } else {
          showMsg(`Defeated by ${result.monsterName}...`);
        }
        return next;
      });
    }, 400);
  };

  const handleSwitchZone = (zoneId: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const result = switchZone(prev, zoneId);
      if (!result) {
        showMsg("Zone locked!");
        return prev;
      }
      saveState(result);
      showMsg(`Entered ${ZONES[zoneId].name}`);
      setBattleResult(null);
      return result;
    });
  };

  return (
    <div className="grid gap-3">
      <h2 className="text-lg font-semibold text-gray-300">Fight Monsters</h2>

      {/* Zone Selector */}
      <div className="flex flex-wrap gap-2">
        {ZONES.map((z) => {
          const isUnlocked = z.id <= unlocked;
          const isCurrent = z.id === state.currentZone;
          return (
            <button
              key={z.id}
              onClick={() => handleSwitchZone(z.id)}
              disabled={!isUnlocked}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isCurrent
                  ? "bg-purple-800 border border-purple-600 text-purple-200"
                  : isUnlocked
                  ? "btn-dungeon"
                  : "bg-dungeon-900 text-gray-700 cursor-not-allowed"
              }`}
            >
              {z.name} {!isUnlocked && "🔒"}
            </button>
          );
        })}
      </div>

      {/* Current Zone Info */}
      {zone && (
        <div className="card">
          <div className="text-sm text-gray-400 mb-1">{zone.name}</div>
          <div className="text-xs text-gray-500 mb-3">{zone.description}</div>
          <div className="text-xs text-gray-500 mb-2">
            Monsters: {zone.monsters.map((m) => m.name).join(", ")}
          </div>
        </div>
      )}

      {/* Fight Button */}
      <button
        onClick={handleFight}
        disabled={fighting || state.hp <= 0}
        className="w-full py-3 bg-red-800 border border-red-700 rounded-xl font-bold text-red-100
                   hover:bg-red-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {fighting ? "⚔️ Fighting..." : state.hp <= 0 ? "💀 Need to heal..." : "⚔️ Fight!"}
      </button>

      {/* Battle Result */}
      {battleResult && (
        <div className={`card border-2 ${battleResult.victory ? "border-green-700" : "border-red-700"}`}>
          <div className={`font-bold text-lg mb-2 ${battleResult.victory ? "text-green-400" : "text-red-400"}`}>
            {battleResult.victory ? "🏆 Victory!" : "💀 Defeat!"}
          </div>
          <div className="text-sm text-gray-300 mb-1">
            vs. <span className="font-semibold">{battleResult.monsterName}</span>
          </div>
          {/* Battle log */}
          <div className="text-xs text-gray-500 mb-2 space-y-0.5 max-h-24 overflow-y-auto">
            {battleResult.log.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
          {battleResult.victory && (
            <>
              <div className="text-gold-400 font-bold">+{battleResult.goldEarned} gold</div>
              {battleResult.lootDropped.length > 0 && (
                <div className="mt-2">
                  <div className="text-xs text-gray-500 mb-1">Loot dropped:</div>
                  {battleResult.lootDropped.map((item) => (
                    <div key={item.id} className="text-sm text-purple-400">
                      🎒 {item.name} — {item.effect}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          <div className="text-xs text-red-400 mt-1">HP lost: {battleResult.playerHpLost}</div>
        </div>
      )}
    </div>
  );
}
