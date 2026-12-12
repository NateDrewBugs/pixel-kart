# Pixel Kart GP: working notes for Claude

A GBA-style mode-7 kart racer in one HTML page. It's NateDrew's game, (c) all rights reserved (see LICENSE).
The live site is GitHub Pages from this repo: natedrewbugs.github.io/pixel-kart (it runs `play.html`).

## Layout
- `play.html`, `sfx.js`, `sw.js`, `index.html`, `*.mp3`, `music/`, icons: **the live site**. Built output, don't hand-edit.
- `src/`: the game's source, split by subsystem. `head.html` is the page shell, then the JS parts (their order is in `src/tools/build.py`).
  - `p0_consts.js`: constants, **BUILD number**. `p0_themes_new.js` / `themes_old.js`: tracks (themes), cups.
  - `p3_track.js`: track painting (decks, rails, pads, gaps, notches, mud/ice, creeks, cuts, fences). `p4_kart.js`: kart physics, jumps, hops, falling.
  - `p5_race.js`: race rules. `p5b_hazards.js`: cows, moles, snowmen, barrels. `p5c_mission.js`: missions.
  - `p6_render.js`: mode-7 renderer and sprites. `p6b_backdrop.js`: skylines. `p7_game.js`: game states, menus, loading, HUD calls. `p7d_hud.js`: HUD.
  - `p8*`: input, online, friends, chat. `p9*`: audio, replays. `r*`: helpers, font, sprite/model data.
  - `music/race_embedded.mp3`: the in-game race loop (a different cut from the site's `race.mp3`).
- `src/tools/`: build scripts and test scripts (`check_*.py`). `phantom_*`: how Phantom Pier's layout was traced and generated.

## Build a version (every time)
1. Bump `var BUILD = N;` in `src/p0_consts.js`.
2. `python3 src/tools/build.py`: writes `../pk_build/play_full.html` (beside the repo). The first run also makes `src/p9_sfx_data.js` from `sfx.js` + the mp3s. That file is ~7 MB: **never commit it**.
3. `python3 src/tools/sitebuild.py N`: writes `play.html`, `sfx.js`, `sw.js` in the repo root, plus `../pk_build/play_unlocked.html` (everything unlocked).
4. Send the user **only** `play.html` and `play_unlocked.html`.
5. **Only put it on GitHub when the user asks.** Commit the root files plus any changed `src/` files. Never commit `play_unlocked.html` or `src/p9_sfx_data.js`.
- Editing sounds: change them in `src/p9_sfx_data.js` and build. `sitebuild` then rewrites `sfx.js`, which is the copy that's kept in git.

## How the user wants to work
- **Questions are not commands.** When asked "why…?", explain and don't change anything until asked.
- **Never revert or remove a feature without asking first.**
- **No guessing.** Measure from references. Study a reference closely, then say what you learned before building from it.
- **Verify before claiming a fix:** top-down render plus in-race shots, close up and head-on at corners and joins, not one overview. Check every instance, not a sample.
- No Nintendo assets, names or likenesses (references can inspire layout only).
- Hates jagged visuals, clutter and low-poly-looking 3D. Prefer clean mode-7 ground features.
- Each track and cup needs its own identity and theme. Don't pack every gimmick into one track.
- Features must make sense: shortcuts need a reason, jump pads must line up with and be sized to their gaps, and rails don't run over jumps.
- They test on iPhone (phone UI) and a 144 Hz PC.
- Keep replies short. Lead with the result.

## Testing (src/tools/check_*.py, Playwright + Chrome)
- Set `PK_PLAY` to a built file, or they default to `../pk_build/play_full.html`. Output images go to `/tmp`.
- `check_phtop.py` / `check_railtop.py`: top-down map with rails. `check_phshot.py`, `check_sweep.py`, `check_cornersweep.py`: in-race shots at track fractions and lanes.
- `check_railx.py` (rail crossings), `check_railall.py` / `check_railends.py` (near-overlaps, rail ends, near-miss gaps).
- `check_gapjump.py` (does every jump land), `check_hopgap.py` (hop over the void), `check_jumps.py` / `check_spikes.py` / `check_prof.py` / `check_wrapt.py` (frame-time spikes on jumps).
- `check_trickban.py`: HUD overlap of the trick text and banners.
- These were written against Phantom Pier. Change the track name or fractions as needed.

## Things worth knowing
- Track positions are fractions 0..1 of the lap. `tr.N` samples. Lanes are offsets across the track (half width about 35).
- `sharp: true` tracks (Phantom Pier) get rails from `Track.sharpRails`: one line per side, arcs round outside corners, loops cut on the inside, then cut where they hit other road. `joinRailEnds` closes near-miss ends. `railOn` in the theme says where rails exist. Gaps there are deliberate (hop or jump spots), so ask before closing one.
- Jumps: ramps set speed to `RAMP_V`, so the jump distance is fixed. Size gaps to the jump (Phantom Pier's two big gaps are equal for this reason).
- Hops count as airborne for edge falls (`hopping` in `p4_kart.js`). A hop carries about 28 to 30 units.
- `VOID_LITE` (lower-detail void in the air) is switched off. `Game.warmJumps` draws the jump views during loading so the first jump doesn't hitch.
- Trick text drops below a LAP / FINAL LAP / NEW RECORD banner.
- Phantom Pier and Color Road: `flatVoid` + `skyboxVoid` (a flat GBA-style picture under the edge that slides when you turn and drops when you jump; Color Road also `skyboxSky`, no horizon). `edgeThick`/`edgeCols`: a cheap screen-space side band under track edges (none on the plank bridge: `track.noEdge`).
- Sharp tracks: `matchRailWalls` makes walls = drawn rails. Kart wall body is the drawn size (RX 4.6, RY 3.4 × class size). `check_walls.py` finds invisible walls and drive-through rails.
- TRYING OUT: Blaze only (`HD_KARTS`) uses `KART_HD_VOXELS` drawn by `renderKartFrameHD` at double resolution (big driver, round tyres, gold hubs, inner lines, pixel shading). Trick flips and tyre roll still use the old frames for it. Next step if approved: every racer, bike and horse.

## Ideas parked (not to build unless asked)
Barnyard Run is in the user's "back pocket": keep it, never remove it. Later tracks: Dino Circuit, Downtown Traffic, Hound Keep, Dust Quarry. Clean up Runway Rush (remove fire, split and jump). Temple Garden jump frame drops. Missions using the new hazards. Phantom Pier: ladder, coins, flickering bridge.
