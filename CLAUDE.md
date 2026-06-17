# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Dungeon Empire — AI-powered idle clicker game. Next.js 14 App Router + TypeScript + Tailwind CSS.

## Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run start    # Start production server
```

## Architecture

```
src/
  app/
    page.tsx          # Entry — renders <GameScreen />
    layout.tsx         # Root layout, dark theme
    globals.css        # Tailwind + custom .card/.btn/.btn-gold/.btn-dungeon + .animate-fly
    api/events/
      route.ts         # POST — DeepSeeker v4 Pro event generator. Falls back to hardcoded if no API key.
  lib/
    types.ts           # All TypeScript types: GameState, Zone, Monster, UpgradeDef, WorkerDef, LootItem, GameEvent, BattleResult
    gameData.ts        # Static data: INITIAL_STATE, UPGRADES[6], WORKERS[5], ZONES[4], ALL_LOOT[12], rarity colors
    gameState.ts        # Pure functions: load/save/reset (localStorage), tick, battle, buyUpgrade, buyWorker, switchZone, derived stats
    aiEvents.ts         # generateAIEvent() — calls /api/events, falls back to FALLBACK_EVENTS[10] hardcoded
  components/
    GameScreen.tsx       # Main game UI: stats bar, click area, tab nav (upgrades/workers/monsters/inventory/events)
    UpgradesPanel.tsx    # Buy upgrades (pickaxe, cart, drill, campfire, market, treasury)
    WorkersPanel.tsx     # Hire workers (gatherer, guard, scout, knight, merchant)
    MonsterPanel.tsx     # Zone selector + fight button + battle results with turn log
    Inventory.tsx        # Loot display with rarity colors
    EventLog.tsx         # Event history + "Seek Fate" button for AI events
```

## State Flow

- `GameState` persisted to `localStorage` key `dungeon-empire-save`
- Passive income: 1s interval calls `tick(state, elapsed)` — caps at 2s to prevent tab-away surges
- Battle: simple turn-based loop (player ATK vs monster HP, monster ATK vs player DEF), max 50 rounds
- HP regen: +0.5/sec passive
- Zone unlock: based on `totalGoldEarned`, not current gold

## AI Integration

- `/api/events` POST → DeepSeeker `/chat/completions` with `deepseek-chat` model
- System prompt instructs JSON-only output with title/description/effect/goldReward
- Falls back to `FALLBACK_EVENTS` if `DEEPSEEKER_API_KEY` env var is missing or API call fails
- Configure via `.env.local`: `DEEPSEEKER_API_KEY` and `DEEPSEEKER_BASE_URL`
