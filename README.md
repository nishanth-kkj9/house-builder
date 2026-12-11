# Timber & Mortar

A cozy, procedural 3D village and multi-story house builder built with React, TypeScript, Three.js, WebAudio, and Firebase. Construct multi-story homes up to 8 floors across six districts, furnish rooms, add yards and animated animals, connect cobblestone streets, earn real-time rent and market income, and complete Mayor Contracts.

## Quick Start

```bash
bun install
bun run dev
```

Open `http://localhost:3000` in your browser.

- **Direct Free Sandbox ($5M):** `http://localhost:3000/?mode=sandbox`
- **Skip Title Screen:** `http://localhost:3000/?autostart=1` (combine as `?mode=sandbox&autostart=1`)

## Controls

| Input | Action |
|---|---|
| Drag Orbit | Orbit 3D camera around the village |
| Scroll | Zoom camera in and out |
| `W` `A` `S` `D` | Pan camera (or walk in Walkthrough mode) |
| `1`–`0` | Quick-select build tool in the active phase |
| `R` | Rotate active build tool or moving object by 90° |
| `G` | Activate **Move** tool (relocate/rotate existing objects) |
| `X` | Activate **Demolish** tool |
| `Z` / `Ctrl+Z` | Undo last build or move |
| `Ctrl+Y` / `Ctrl+Shift+Z` | Redo |
| `[` / `]` | Switch active floor (`1F`–`8F`) |
| `C` | Toggle upper-floor Cutaway view |
| `V` | Toggle first-person Walkthrough mode |
| `L` | Cycle lighting (`Daylight`, `Golden Hour`, `Evening`) |
| `F` | Center camera on active district |
| `H` | Collapse or expand the Build Studio sidebar |
| `M` | Toggle WebAudio sound effects |
| `P` / `Esc` | Pause or cancel an active move |

## Scripts

```bash
bun run dev      # Start Vite dev server on port 3000
bun run lint     # Run TypeScript typechecking (tsc --noEmit)
bun run test     # Run node:test unit suites via tsx
bun run build    # Build production bundle into dist/
bun run preview  # Preview production build
bun run clean    # Cross-platform cleanup of dist/
```

## Architecture

- **`src/App.tsx`** — Central application state (mode, screen, contracts, mayor dispatches, undo/redo history, local + cloud saves, simulation ticks, keyboard shortcuts).
- **`src/components/HouseViewport.tsx`** — Imperative Three.js renderer mounted once with ref-bridged state, zero-GC animation loop, particle pool, raycasting, walkthrough mode, and software-WebGL fallback.
- **`src/components/GameHud.tsx` & `PartIcons.tsx`** — Pure React UI overlay: title screen, 9-phase build studio sidebar, SVG part icons, district/floor controls, contracts, and cloud save modal.
- **`src/game/constructionRules.ts`** — 78 part definitions across 9 phases, 2m grid and 2.6m story math (`1F`–`8F`), wall/cutout snapping, placement/move validation, presets (`cottage`, `l_villa`, `townhouse`, `manor`, `farmstead`, `hamlet`, `stress1000`), and local save serialization.
- **`src/game/villageGameplay.ts`** — Pure simulation engine (`computeVillageSimulation`): district rank progression, housing/commerce/nature/civic needs, spatial synergy auras, Mayor Contracts, and dispatch events.
- **`src/game/instancedParts.ts` & `models.ts` & `textures.ts`** — GPU instancing (`InstancedMesh`), `three-mesh-bvh` picking, procedural multi-mesh 3D builders, 52 PBR materials, animated animals/props, seeded canvas textures, and environment actors.
- **`src/game/audio.ts` & `audio2.ts`** — Procedural WebAudio synthesizer with pentatonic build streaks, material SFX, music stems, and ambient soundscapes.
- **`src/game/cloudPersistence.ts` & `firebaseStorage.ts` & `firestore.rules`** — Verified-owner Firestore persistence with strict schema validation, client sanitization, and `2500`-placement limit.

## Changelog

### v0.1.0 — Full Village Simulation, Instancing & PWA
- **Architecture & Determinism (M0)**: Zustand store, deterministic seeded PRNG (`mulberry32`), fixed 250ms simulation stepper, WebGL context-loss recovery, and strict Three.js resource disposal.
- **Structural Engineering & Blueprints (M1)**: Flood-fill room enclosure & comfort detection, adjacency mesh glue, cascading structural support graph, drag-build fill, and `.tmblueprint.json` schematic stamping.
- **Living Town Simulation (M2)**: A* pathfinding villagers (`24` max agents) with needs & moods, road-connectivity commercial supply audit, 8 Mayor Dispatch events, fire hazards with fountain immunity, and Citizen Daily Requests.
- **Audio, Post-FX & Seasons (M3)**: Procedural music & ambient beds, quality-tiered UnrealBloom + DOF photo mode, camera shake/particles/weather, and 4-season cycle (`Spring`, `Summer`, `Autumn`, `Winter`).
- **Accessibility & Multi-Input (M4)**: 6-step interactive onboarding coach, custom keybindings, colorblind & reduced-motion modes, mobile touch confirm bar + virtual joystick, and Gamepad support.
- **Performance, Content & Balance (M5)**: `InstancedMesh` batching + `three-mesh-bvh` picking + distance LOD, compressed textures, `metal_roof` + `Manor`/`Farmstead`/`1K City` presets, 8 local achievements, and 30-day economy balance simulation.
- **Sharing & PWA (M6)**: Installable offline-ready PWA, `TM1:` share codes & curated community gallery, privacy-safe DNT-respecting analytics, and CI workflow.

## Credits

- Built from the Google AI Studio React + Vite TypeScript starter template.
- All 3D meshes, UI icons, and WebAudio sound effects are procedurally generated in-repo with Three.js and the Web Audio API. See `CREDITS.md`.

