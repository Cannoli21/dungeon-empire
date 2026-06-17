"use client";

import type { GameState } from "@/lib/types";
import { WORKERS } from "@/lib/gameData";
import { buyWorker, getWorkerCost, saveState } from "@/lib/gameState";

interface Props {
  state: GameState;
  setState: (fn: (prev: GameState | null) => GameState | null) => void;
  showMsg: (msg: string) => void;
}

export function WorkersPanel({ state, setState, showMsg }: Props) {
  const handleBuy = (workerId: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const result = buyWorker(prev, workerId);
      if (!result) {
        const count = prev.workers[workerId] ?? 0;
        const cost = getWorkerCost(workerId, count);
        showMsg(`Need ${cost} gold!`);
        return prev;
      }
      saveState(result);
      showMsg(`Hired!`);
      return result;
    });
  };

  return (
    <div className="grid gap-3">
      <h2 className="text-lg font-semibold text-gray-300">Hire Workers</h2>
      {WORKERS.map((w) => {
        const count = state.workers[w.id] ?? 0;
        const cost = getWorkerCost(w.id, count);
        const canAfford = state.gold >= cost;
        return (
          <div key={w.id} className="card flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-200">{w.name}</div>
              <div className="text-xs text-gray-500">{w.description}</div>
              <div className="text-xs text-blue-400/70 mt-0.5">Owned: {count}</div>
              <div className="progress-bar mt-1.5">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.min(100, (state.gold / cost) * 100)}%` }}
                />
              </div>
            </div>
            <button
              onClick={() => handleBuy(w.id)}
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
