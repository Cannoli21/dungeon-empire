"use client";

import type { GameState } from "@/lib/types";

interface Props {
  state: GameState;
  onGenerate: () => void;
}

export function EventLogPanel({ state, onGenerate }: Props) {
  const events = [...state.eventLog].reverse();

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-300">Event Log</h2>
        <button onClick={onGenerate} className="btn-gold text-xs">
          🔮 Seek Fate
        </button>
      </div>

      {events.length === 0 ? (
        <div className="text-gray-600 text-center py-8">
          No events yet. Click "Seek Fate" — the AI (or fallback) will generate one.
        </div>
      ) : (
        <div className="grid gap-2">
          {events.map((evt) => (
            <div key={evt.id} className="card border-dungeon-600">
              <div className="flex items-center justify-between mb-1">
                <div className="font-semibold text-sm text-gray-200">{evt.title}</div>
                <div className="text-xs text-gray-600">
                  {new Date(evt.timestamp).toLocaleTimeString()}
                </div>
              </div>
              <div className="text-xs text-gray-400 mb-1">{evt.description}</div>
              <div className="text-xs font-medium text-gold-400/80">{evt.effect}</div>
              {evt.goldReward !== undefined && evt.goldReward !== null && (
                <div className={`text-xs font-bold mt-1 ${evt.goldReward >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {evt.goldReward >= 0 ? "+" : ""}{evt.goldReward} gold
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
