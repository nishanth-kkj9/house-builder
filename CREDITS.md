# Credits & Asset Attribution — Timber & Mortar

## 3D Geometry & Materials
- All 78 architectural, interior, nature, animal, and civic 3D models (`src/game/parts/*.ts`) are procedurally generated at runtime using Three.js primitives and `BufferGeometryUtils`.

## Textures
- Seeded procedural canvas textures (brushed concrete, framing timber, clapboard siding, oak hardwood, fieldstone, cobblestone, contact shadow) are generated deterministically in `src/game/textures.ts`.
- Photographic PBR surface textures (`src/assets/images/tex_meadow_turf_*.jpg`, `tex_brick_masonry_*.jpg`, `tex_slate_shingles_*.jpg`) are downscaled 512x512 seamless tiles loaded asynchronously via `requestIdleCallback`.

## Audio & Music
- Interactive WebAudio synthesis (`src/game/audio.ts`) and procedural PCM WAV Foley/music/ambience beds (`src/game/audio2.ts` via Howler.js) are generated in-browser with zero external audio downloads.

## Open Source Libraries
- React, TypeScript, Vite, Tailwind CSS, Zustand, Three.js, `three-mesh-bvh`, Howler.js, Motion, Lucide React, Firebase JS SDK, and `vite-plugin-pwa`.
