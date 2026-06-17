"use client";

import { useState, useEffect, useCallback } from "react";
import type { GameState } from "@/lib/types";
import { loadState, saveState, tick, getTotalGps, getTotalAtk, getTotalDef, getUnlockedZones, getPrestigeMultiplier, getMaxHp } from "@/lib/gameState";
import { ZONES } from "@/lib/gameData";
import { generateAIEvent } from "@/lib/aiEvents";
import { UpgradesPanel } from "./UpgradesPanel";
import { WorkersPanel } from "./WorkersPanel";
import { MonsterPanel } from "./MonsterPanel";
import { InventoryPanel } from "./Inventory";
import { EventLogPanel } from "./EventLog";
import { PrestigePanel } from "./PrestigePanel";

export function GameScreen() {
  const [state, setState] = useState<GameState | null>(null);
  const [activeTab, setActiveTab] = useState<"upgrades" | "workers" | "monsters" | "inventory" | "events" | "prestige">("upgrades");
  const [message, setMessage] = useState<string>("");
  const [clickEffect, setClickEffect] = useState<{ x: number; y: number; id: number }[]>([]);
  const [bounceKey, setBounceKey] = useState(0);

  // Load state
  useEffect(() => {
    setState(loadState());
  }, []);

  // Passive income tick — every second
  useEffect(() => {
    if (!state) return;
    const interval = setInterval(() => {
      setState((prev) => {
        if (!prev) return prev;
        const elapsed = (Date.now() - prev.lastSaveTime) / 1000;
        const next = tick(prev, Math.min(elapsed, 2)); // cap at 2s to prevent huge jumps
        saveState(next);
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [state !== null]);

  // Save on unload
  useEffect(() => {
    const handler = () => { if (state) saveState(state); };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [state]);

  const showMsg = useCallback((msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 2000);
  }, []);

  // Click gold
  const handleClick = useCallback((e: React.MouseEvent) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = { ...prev };
      const mult = getPrestigeMultiplier(next);
      next.gold += next.goldPerClick * mult;
      next.totalGoldEarned += next.goldPerClick * mult;
      saveState(next);
      return next;
    });
    // Click effect
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setClickEffect((prev) => [...prev.slice(-8), { x, y, id }]);
    setTimeout(() => setClickEffect((prev) => prev.filter((c) => c.id !== id)), 600);
    setBounceKey((prev) => prev + 1);
  }, []);

  // AI Event
  const handleAIEvent = useCallback(async () => {
    showMsg("Seeking fate...");
    const event = await generateAIEvent();
    setState((prev) => {
      if (!prev) return prev;
      const next = { ...prev };
      next.eventLog = [...next.eventLog, event];
      if (event.goldReward) {
        next.gold += event.goldReward;
        next.totalGoldEarned += Math.max(0, event.goldReward);
      }
      if (event.lootItem) {
        next.inventory = [...next.inventory, event.lootItem];
      }
      saveState(next);
      return next;
    });
    showMsg(event.title);
  }, [showMsg]);

  if (!state) return <div className="flex items-center justify-center min-h-screen text-gray-500">Loading...</div>;

  const gps = getTotalGps(state);
  const atk = getTotalAtk(state);
  const def = getTotalDef(state);
  const maxHp = getMaxHp(state);
  const prestigeMult = getPrestigeMultiplier(state);
  const unlockedZones = getUnlockedZones(state);
  const zone = ZONES[state.currentZone];
  const displayClickGold = state.goldPerClick * prestigeMult;

  const tabs = [
    { id: "upgrades" as const, label: "⚒️ Upgrades" },
    { id: "workers" as const, label: "👥 Workers" },
    { id: "monsters" as const, label: "⚔️ Fight" },
    { id: "inventory" as const, label: "🎒 Loot" },
    { id: "events" as const, label: "🔮 Events" },
    { id: "prestige" as const, label: `🌟 Prestige${state.prestigeCurrency > 0 ? ` (${state.prestigeCurrency})` : ""}` },
  ];

  return (
    <div className="max-w-2xl mx-auto p-3 sm:p-6 min-h-screen flex flex-col gap-4">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-gold-400 tracking-wide">Dungeon Empire</h1>
        <p className="text-gray-500 text-sm">Click to gather gold. Build your empire.</p>
      </div>

      {/* Stats Bar */}
      <div className="card grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-sm">
        <div>
          <div className="text-gray-500">Gold</div>
          <div className="text-gold-400 text-xl font-bold">{Math.floor(state.gold).toLocaleString()}</div>
        </div>
        <div>
          <div className="text-gray-500">GPS</div>
          <div className="text-green-400 text-xl font-bold">+{gps.toFixed(1)}</div>
        </div>
        <div>
          <div className="text-gray-500">HP</div>
          <div className="text-red-400 text-xl font-bold">{Math.ceil(state.hp)}/{maxHp}</div>
        </div>
        <div>
          <div className="text-gray-500">Zone</div>
          <div className="text-purple-400 text-xl font-bold">{zone?.name ?? "???"}</div>
        </div>
      </div>

      {/* Click Area */}
      <div className="relative">
        <button
          key={bounceKey}
          onClick={handleClick}
          className="w-full h-40 sm:h-48 bg-gradient-to-b from-dungeon-700 to-dungeon-800
                     border-2 border-dungeon-600 rounded-2xl flex flex-col items-center justify-center
                     hover:border-gold-600/50 hover:from-dungeon-600 hover:to-dungeon-700
                     animate-click-bounce active:ring-2 active:ring-gold-400/30
                     select-none cursor-pointer shadow-lg shadow-black/30 group"
        >
          <span className="text-5xl sm:text-6xl mb-2 group-active:scale-110 transition-transform">⛏️</span>
          <span className="text-gold-400 font-bold text-lg">+{displayClickGold.toFixed(1)} gold per click</span>
        </button>
        {/* Floating click numbers */}
        {clickEffect.map((c) => (
          <span
            key={c.id}
            className="absolute text-gold-400 font-bold text-lg pointer-events-none animate-fly"
            style={{ left: c.x, top: c.y }}
          >
            +{displayClickGold.toFixed(1)}
          </span>
        ))}
      </div>

      {/* Message Toast */}
      {message && (
        <div className="text-center text-gold-400 font-semibold animate-pulse">{message}</div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-dungeon-600 pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 rounded-t-lg text-sm font-medium transition-colors ${
              activeTab === t.id
                ? "bg-dungeon-700 text-gold-400 border-t border-x border-gold-600/30"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1">
        {activeTab === "upgrades" && <UpgradesPanel state={state} setState={setState} showMsg={showMsg} />}
        {activeTab === "workers" && <WorkersPanel state={state} setState={setState} showMsg={showMsg} />}
        {activeTab === "monsters" && <MonsterPanel state={state} setState={setState} showMsg={showMsg} />}
        {activeTab === "inventory" && <InventoryPanel state={state} />}
        {activeTab === "events" && <EventLogPanel state={state} onGenerate={handleAIEvent} />}
        {activeTab === "prestige" && <PrestigePanel state={state} setState={setState} showMsg={showMsg} />}
      </div>

      {/* Footer */}
      <div className="text-center text-gray-600 text-xs pb-4">
        Auto-saves to browser • Zone {state.currentZone + 1}/{ZONES.length} • {state.monstersKilled} kills
        {prestigeMult > 1 && ` • ${prestigeMult.toFixed(2)}x prestige`}
      </div>
    </div>
  );
}
