# Timber & Mortar — Playtest & QA Matrix

| Scenario | Platform / Viewport | Steps | Expected Result |
|---|---|---|---|
| **1. Core Career Loop** | Desktop `1440x900` | Launch → Play Career ($65K) → Follow Onboarding Coach (Slab → Wall → Door → Roof → Inspector → Report) | All 6 steps advance cleanly; Inspection Report shows grade & stats without errors. |
| **2. Build / Rotate / Move / Demolish / Undo / Redo** | Desktop `1440x900` | Place slab + wall → `R` rotate → `G` move → `X` demolish → `Z` undo → `Ctrl+Y` redo | Ghost preview tracks cursor; cascade demolish refunds accurately; undo/redo restore state cleanly. |
| **3. 1,000-Part Stress Test** | Desktop `1440x900` | Free Sandbox → Click `1K City` preset → Inspect `window.__TM_RENDER_STATS__` & Backquote perf overlay | ~985 parts render cleanly across all 6 districts; draw calls stay `<= 300`; BVH picking stays responsive. |
| **4. Walkthrough, Cutaway & Lighting** | Desktop `1440x900` | `C` toggle cutaway → `]` switch to `2F` → `V` enter Walk mode (`WASD` walk) → `L` cycle Daylight / Golden / Evening | Upper stories hide in cutaway; evening turns on streetlamps & interior glow; `V` returns cleanly to Orbit. |
| **5. Mobile Touch Controls** | Mobile `390x844` | Tap canvas to preview placement → Confirm / Rotate / Cancel touch bar; toggle Walk mode for virtual joystick | All buttons meet `>= 44px` tap target; no horizontal page overflow. |
| **6. Achievements, Photo Mode & Gallery** | Desktop `1440x900` | Pause → Open Settings, Achievements, Gallery & Share Codes (`TM1:` copy/import) → Open Photo Mode | Modals open/close cleanly; `TM1:` codes import exact village; Photo Mode isolates viewport cleanly. |
