# Deep Research: Idle/Clicker Game Design for Dungeon Empire

> Synthesized from 5 web searches, 6 source deep-fetches. June 2026.

---

## 1. Progression Math: The Formulas

### The Industry Standard

```
Cost = BaseCost × GrowthFactor^OwnedCount
```

**GrowthFactor = 1.15** is near-universal (Cookie Clicker, Adventure Capitalist, every Godot/Phaser blueprint analyzed).

### Formula Types by Use Case

| Use Case | Formula | Notes |
|----------|---------|-------|
| Generator cost | `base × 1.15^owned` | Smooth exponential, never trivializes past purchases |
| Upgrade cost | `base × 1.5^level` | Steeper — forces diversification |
| Upgrade effect | `base + level × 0.2` | Linear gain, diminishing returns on investment |
| XP to level | `100 × 1.1^level` | Gradual slowdown |
| Monster HP | `base × 1.2^zone` | Party-level scaling |

**Anti-patterns flagged across sources:**
- Linear cost scaling → trivial to max out
- Polynomial cost (>n²) → sudden walls
- No big-number system → float overflow at ~1.8e308

### Big Number Requirement

Standard `number` (double) breaks at ~1.8e308. For a game that can reach that:
- Mantissa + Exponent pair (`{m: 1.0–9.99, e: int}`)
- Or use `Decimal` library
- Dungeon Empire currently uses plain JS numbers — **will break if scope expands past ~e308 gold**

**Sources:** [Stack Overflow formula thread](https://stackoverflow.com/questions/76700683/what-formulas-to-use-for-clicker-incremental-games), [The Math of Idle Games Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii)

---

## 2. Prestige Mechanics: The Missing Heartbeat

### What Dungeon Empire is Missing

Dungeon Empire has no reset mechanic. Every idle game that retains players beyond Day 3 has prestige. It is the single most-cited retention feature across all sources.

### How Prestige Works

1. Player hits a plateau (progress slows, costs outpace income)
2. Player chooses to reset **most** progress
3. Receives **prestige currency** based on lifetime or run earnings
4. Prestige currency buys **permanent multipliers** that make the next run faster

### Real-World Prestige Formulas

| Game | Formula | Doubling Cost |
|------|---------|---------------|
| Realm Grinder | Based on max earnings (quadratic) | ~4× earnings |
| AdVenture Capitalist | `150 × √(lifetime / 10¹⁵)` | ~3-4× earnings |
| Cookie Clicker | `∛(lifetime / 10¹²)` | ~8× earnings |
| Egg, Inc. | `(run / 10⁶)^0.14` | ~128× earnings |
| Clicker Heroes | Based on upgrades purchased (log effect) | Flat curve |

**Recommendation for Dungeon Empire:** Cookie Clicker's cube-root formula — simplest, proven, player-friendly doubling pace.

### Recommended Implementation

```typescript
function calcPrestigeCurrency(lifetimeEarned: number): number {
  return Math.floor(Math.cbrt(lifetimeEarned / 1_000_000));
}

function prestigeMultiplier(currency: number): number {
  return 1 + currency * 0.05; // 5% per point
}
```

### Critical Design Rules (multi-source consensus)

1. **Preview UI is mandatory** — show exactly how much prestige currency earned before reset
2. **First prestige at 45-90 minutes** — players who prestige in session 1 have ~3× Day-7 retention
3. **Multiplier bonus, not cost reduction** — reducing costs trivializes early game; multiplying production preserves feel
4. **Celebrate the reset** — fireworks, animation, congratulatory text. Reset = achievement, not loss
5. **Cascading resets for multi-layer** — layer 2 reset triggers layer 1 reset automatically

### Prestige Upgrades (what to spend prestige currency on)

- **Global production multiplier** (+5-10% per level)
- **Starting gold bonus** (skip early grind)
- **Automation unlocks** (workers start hired)
- **New content unlocks** (prestige-only zones, monsters, loot)
- **QoL** (auto-buy upgrades, bulk purchase, number notation toggle)

**Sources:** [The Math of Idle Games Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii), [ModdingTree Prestige Guide](https://moddingtree.com/guide/recipes/prestige), [Incremental Adventures Steam Discussion](https://steamcommunity.com/app/1371630/discussions/0/3103512736625732459)

---

## 3. Player Retention & Session Design

### The Three-Layer Loop Model

| Layer | Timescale | What Happens |
|-------|-----------|--------------|
| **Core** | Seconds–minutes | Click → earn → spend → click faster |
| **Progression** | Hours–days | New automations, zones, currencies unlocked |
| **Meta** | Days–weeks | Prestige, seasonal events, achievements, collection |

**Key rule:** Don't show all layers at once. Reveal progression layer at ~level 5-10, meta layer at Day 2-3.

### The Three-Phase Feel Model

| Phase | Player State | Duration | Design Need |
|-------|-------------|----------|-------------|
| **Scramble** | Active tapping, rapid decisions | Minutes | Responsive UI, clear choices, instant feedback |
| **Automation** | Watching systems, optimizing | Minutes–hours | Dashboard clarity, "buy max" buttons |
| **Wall** | Progress slows, prestige approaches | Hours | Clear prestige incentive, preview, motivation |

### Session Metrics

- Average idle game session: **~8 minutes**
- Idle game stickiness (daily return): **~18%** vs. 10.5% hyper-casual
- Day-7 retention target: **10-15%**

### The "Fading Pendulum" Problem (Gold & Goblins case study)

When a player upgrades everything, runs out of currency, and has nothing to do → they leave.

**Fix:** Always have a nearby achievable goal. Layer mechanics so when one loop slows, another (event, puzzle, achievement) activates.

### Critical Retention Killers

1. **Invisible walls** — >10 min with zero progress, zero affordable purchases
2. **Decision paralysis** — >5-8 upgrade options at once (unlock progressively)
3. **Number meaninglessness** — values so large they lose context (use notation tiers)
4. **Prestige confusion** — player doesn't understand what reset gains them

**Sources:** [Machinations Idle Game Design](https://machinations.io/articles/idle-games-and-how-to-design-them), [GDevelop Casual Game Loops](https://gdevelop.io/blog/casual-game-loops), [GameAnalytics](https://www.gameanalytics.com/blog/how-to-make-an-idle-game-adjust), [PocketGamer Gold & Goblins](https://www.pocketgamer.biz/the-ins-and-outs-of-retention-in-an-idle-game-with-merge-and-puzzle-elements/), [Nightclub Tycoon Experiment](https://www.theexperimentation.group/our-work/nightclub-tycoon-are-idle-games-clicker-games)

---

## 4. UI/UX Design Patterns

### Three-Zone Vertical Layout (Industry Standard)

```
┌─────────────────────────┐
│  TOP: Fixed HUD         │  ← Gold, GPS, HP, Zone (always visible)
│  (stats bar)            │
├─────────────────────────┤
│  MIDDLE: Interaction    │  ← Click target, combat button
│  (hero area)            │     Animated, breathing, particles
├─────────────────────────┤
│  BOTTOM: Scrollable     │  ← Upgrades, workers, loot, events
│  (panels/tabs)          │     Scrollable, masked
└─────────────────────────┘
```

**Dungeon Empire already does this well** with the fixed stats bar + click area + tabbed bottom panels.

### Click Feedback: 4-Layer System

Every click should trigger simultaneous:
1. **Visual primary** — scale bounce (1.0 → 1.15 → 1.0 in 80ms)
2. **Visual secondary** — ring flash or glow
3. **Text feedback** — floating `+N` drifting up + fading (600-800ms) ← **Dungeon Empire has this**
4. **Particle burst** — 3-4 small colored particles shooting outward

### Progress Affordance

Each generator/upgrade row should show a **thin progress bar** filling toward affordability. This creates visual incentive to keep watching. **Missing from Dungeon Empire — high-priority add.**

### Buy Button States

Two-state color: affordable vs. unaffordable (clearly visually distinct). **Dungeon Empire does this with `disabled:opacity-50` but could be stronger.**

### Mobile-First Rules

| Rule | Dungeon Empire Status |
|------|----------------------|
| Portrait-only or responsive | ✅ Mobile-friendly Tailwind |
| Bottom-third controls | ✅ Tabs at bottom |
| Large touch targets | ✅ Well-sized buttons |
| Time-to-value < 2 seconds | ✅ Immediate clickable |
| No top-corner controls | ✅ Clean layout |

**Sources:** [Phaser Idle Game Tutorial](https://generalistprogrammer.com/tutorials/phaser-idle-clicker-tutorial), [itch.io Addictive Clicker Guide](https://itch.io/blog/1021718/how-to-make-clicker-games-addictive), [Auto Clicker UX Journey](https://dev.to/long_liu_65c881c653e56bac/why-simple-is-the-hardest-feature-to-build-my-ux-journey-with-auto-clicker-fast-16e3), [CivClicker Mobile](https://github.com/dohliam/civclicker-mobile)

---

## 5. Monetization Patterns

### Models for Solo Indie Browser Games

| Model | Revenue Potential | Ethics | Best For |
|-------|------------------|--------|----------|
| **Premium (paid)** | High with quality | No concerns | Deep, long-content games |
| **F2P + cosmetics** | Medium, needs scale | Clean | Broad appeal games |
| **F2P + rewarded ads** | Low-medium | User-controlled | Session-heavy games |
| **F2P + IAP boosters** | Medium-high | Risky — easy to over-monetize | Progression-heavy games |

### Case Study: Magic Research

- Solo dev, premium ($4.99), zero IAP, zero ads
- ~100k players, >$400k in 12 months
- 2 Reddit posts for marketing
- Key: deep systems, high polish, no extraction

### Key Monetization Rules

1. **Prize UX over extraction** — make players feel lucky, not squeezed
2. **Rewarded ads for time-skips/boosts** — player chooses to engage
3. **IAP for convenience, not necessity** — never gate core progression
4. **Over-monetization kills retention** — "players simply migrate away"

**Sources:** [Magic Research Case Study](https://practicaldev-herokuapp-com.freetls.fastly.net/anulagarwal12/a-solo-game-developer-generated-over-400000-in-12-months-from-his-game-with-only-2-reddit-posts-5ahn), [Idle Beast Hunter](https://play.google.com/store/apps/details?id=com.mksidev.idlebeasthunter)

---

## 6. Actionable Next Steps for Dungeon Empire

### Immediate (High Impact, Low Effort)

1. **Add progress bars to upgrade/worker rows** — fills toward affordability. 4 sources confirm this as critical for retention.

2. **Add particle burst on click** — 3-4 small gold particles shooting outward. Adds "juice" — the #1 cited factor in clicker addictiveness.

3. **Add upgrade level display to each row** — currently only shows on hover/expand. Show "Lv. 3" inline.

4. **Add "Buy Max" button** — bulk-purchase upgrades/workers. Cited across sources as key QoL.

### Medium-Term (Core Systems)

5. **Prestige system** — THE biggest missing feature. Cube-root formula on lifetime gold. Prestige shop with permanent multipliers. First prestige trigger at ~45-90 min. Preview UI mandatory.

6. **Offline progress "Welcome Back" screen** — show gold earned while away. Already have the math in `tick()`, just need the UI.

7. **Achievement system** — milestones for: first click, 100 gold, 1000 gold, first monster kill, 100 kills, zone unlock, etc. Achievement counter drives engagement.

8. **Daily reward** — simple login bonus. Small gold amount, scales with progress. Cited as retention insurance.

### Long-Term (Depth)

9. **Second prestige layer** — once prestige is established, add "Ascension" above it
10. **Seasonal events** — limited-time monsters/zones/loot with unique rewards
11. **Multiple prestige upgrade trees** — offensive, economic, QoL branches
12. **Big Number system** — if gold ever risks exceeding ~1e308, switch to mantissa+exponent

---

## 7. Key Formulas Cheat Sheet

```
Generator cost:        base × 1.15^owned
Upgrade cost:          base × 1.50^level
Upgrade effect:        base × (1 + level × 0.2)
Prestige currency:     cbrt(lifetimeGold / 1_000_000)
Prestige multiplier:   1 + (currency × 0.05)
First prestige target: 45-90 min active play
Growth factor sweet spot: 1.15 (industry standard)
```

---

## Sources

1. [The Math of Idle Games, Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii) — Prestige formulas from Realm Grinder, AdVenture Capitalist, Cookie Clicker, Egg Inc., Clicker Heroes
2. [ModdingTree Prestige Mechanic Guide](https://moddingtree.com/guide/recipes/prestige) — Implementation patterns: conversions, cascading resets, preview UI
3. [Machinations: How to Design Idle Games](https://machinations.io/articles/idle-games-and-how-to-design-them) — Economy design, dual-currency, session structure
4. [How to Make Clicker Games Addictive (itch.io)](https://itch.io/blog/1021718/how-to-make-clicker-games-addictive) — Compulsion loops, automation pacing, prestige timing
5. [Casual Game Loops Explained (GDevelop)](https://gdevelop.io/blog/casual-game-loops) — Three-layer loop model (core/progression/meta)
6. [GameAnalytics: How to Make an Idle Game](https://www.gameanalytics.com/blog/how-to-make-an-idle-game-adjust) — Retention benchmarks, session metrics
7. [Gold & Goblins Retention Case Study (PocketGamer)](https://www.pocketgamer.biz/the-ins-and-outs-of-retention-in-an-idle-game-with-merge-and-puzzle-elements/) — Fading pendulum problem and solutions
8. [Nightclub Tycoon Experiment (The Experimentation Group)](https://www.theexperimentation.group/our-work/nightclub-tycoon-are-idle-games-clicker-games) — 6× missions didn't improve retention; quality over quantity
9. [Phaser Idle Clicker Tutorial](https://generalistprogrammer.com/tutorials/phaser-idle-clicker-tutorial) — Three-zone UI layout, click feedback system, progress bars
10. [Stack Overflow: What Formulas for Incremental Games](https://stackoverflow.com/questions/76700683/what-formulas-to-use-for-clicker-incremental-games) — Cost growth formulas, big number handling
11. [Auto Clicker Fast UX Journey](https://dev.to/long_liu_65c881c653e56bac/why-simple-is-the-hardest-feature-to-build-my-ux-journey-with-auto-clicker-fast-16e3) — Bottom-third controls, invisible tool philosophy
12. [Magic Research Solo Dev Case Study](https://practicaldev-herokuapp-com.freetls.fastly.net/anulagarwal12/a-solo-game-developer-generated-over-400000-in-12-months-from-his-game-with-only-2-reddit-posts-5ahn) — $400k/12mo premium idle game, solo developer
13. [Incremental Game (Wikipedia)](https://en.wikipedia.org/wiki/Incremental_game) — Genre definition, three pillars: currency, automation, prestige
14. [Apptrove: Idle Games Beyond App Store Trends](https://apptrove.com/how-to-make-an-idle-game/) — Retention benchmarks, monetization insights
15. [The Incrementreeverse (TV Tropes)](https://tvtropes.org/pmwiki/pmwiki.php/Videogame/TheIncrementreeverse) — Genre conventions and layered prestige patterns
