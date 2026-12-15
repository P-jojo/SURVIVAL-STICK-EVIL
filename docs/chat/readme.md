# Chat history and changes — Survival Stick Evil

Summary of work completed in this chat on December 11–12, 2026. This is a project handoff and change record, not a verbatim transcript.

Repository: **P-jojo/SURVIVAL-STICK-EVIL**  
Prototype title: **Subject 09**  
Project directory: `/workspace/SURVIVAL-STICK-EVIL`

## 1. Initial environment setup

The initial request was to configure the cloud development environment using the cloud-environment-onboarding setup skill. Inspection found an empty repository with no commits, source files, dependencies, or tests. GitHub read access worked. Node.js and npm were available.

After the game requirements arrived, a browser-based prototype was created using Three.js and Vite. The first npm installation failed because the default cache directory was unavailable. Using `/tmp/npm-cache` resolved installation. Installation and startup instructions were saved to the environment configuration draft; saving a draft did not itself start the server or publish a website.

## 2. Requested game and implemented scope

The requested game was a third-person 3D survival horror experience in an abandoned laboratory, with a weakened stickman protagonist, combat, resource management, inventory, puzzles, narrative discovery, and a three-minute demonstration.

The resulting implementation is a procedural prototype, not the full production specification.

### Implemented features

- Six connected areas: Awakening Chamber, Medical Bay, Weapon Cache, Research Archives, Chemical Storage, and Underground Exit.
- Procedural stickman and enemy geometry, basic animated limbs, backpack and pipe geometry.
- First-person and over-the-shoulder cameras, movement collision, sprinting and a speed-based dash.
- Enemy pursuit, directional melee and ranged attacks, ammunition, healing and shield-first damage.
- Health/shield HUD, shield regeneration and return to the awakening chamber after death.
- Supply pickups, archive text, a draggable 32-slot inventory, mirror rotation puzzle and exit gate.
- PBR materials, local lighting, fog, dust points, chemical hazard visuals and synthesized audio cues.
- A title screen and timed 180-second guided camera tour.

The tour is an automated overview. It does not demonstrate all the requested awakening animations, combat choreography or production effects.

## 3. Files created or changed

| Path | Purpose |
| --- | --- |
| `package.json`, `package-lock.json` | Vite, Three.js and browser-test dependencies; npm scripts |
| `index.html` | Game canvas, HUD, title screen and inventory markup |
| `style.css` | Interface styling and control-status display |
| `src/main.js` | Scene generation, controls, animation, combat, inventory, puzzle and rendering |
| `src/systems.js` | Damage, movement collision and mirror-state rules |
| `tests/systems.test.js` | Three gameplay-rule tests |
| `scripts/check-movement.cjs` | Browser movement regression checks |
| `README.md` | Project setup and gameplay instructions |
| `docs/DESIGN.md` | Design specification, dimensions, layouts, diagrams and limitations |
| `.gitignore` | Excludes dependency and build output directories |
| `downloads/Subject-09-Windows.zip` | Published standalone browser package |
| `docs/chat/readme.md` | This chat and change summary |

The standalone packaging helper used during the chat was `/tmp/package-subject.py`. It embedded the built JavaScript and CSS into one HTML file and removed the external font import. That temporary helper is not a committed project file.

## 4. Browser-preview and download troubleshooting

Several environment reconnect attempts reported unavailable or canceled configuration states. After a successful reconnect, the game files were intact and the Vite server returned HTTP 200 on port 5173.

The environment reported an SSH portal but no HTTP preview portal. Screenshots of the user's settings showed no HTTP Previews control; Advanced exposed OIDC and VPN settings instead. Earlier instructions to use an HTTP Previews control did not match the visible interface. No public live game URL was established through those settings.

A Windows-oriented ZIP was then prepared containing:

- `PLAY.html`: bundled game, including JavaScript and CSS.
- `START-GAME.bat`: opens PLAY.html in the default browser.
- `READ-ME.txt`: extraction instructions, controls and limitations.
- `DESIGN.md`: design and technical documentation.

The cloud file links opened a source/file viewer rather than providing a usable download in the user's interface. With explicit user approval, the ZIP was uploaded to GitHub. The downloaded GitHub copy was compared with the local archive and matched.

## 5. Movement freeze: diagnosis and fix

The user reported that the character and game were not moving. A reproducible cause was found: the update loop returned whenever `document.pointerLockElement` was absent. If the browser denied mouse capture, movement and enemy updates stopped. The capture request could also produce an unhandled rejection.

Before the fix, a browser test that denied mouse capture stayed in the Awakening Chamber while movement keys were held and reported a mouse-capture error.

### Changes made

- Decoupled simulation updates from mouse capture.
- Handled failed or unavailable capture requests without stopping gameplay.
- Added arrow-key camera rotation and right-mouse-drag camera control.
- Added explicit pause/resume state and an on-screen control-status message.
- Cleared input on focus loss and when opening inventory.
- Prevented held keys from repeatedly toggling inventory and camera modes.
- Limited gameplay mouse actions to the game canvas.
- Made informational HUD overlays ignore pointer events.
- Updated controls in the documentation and rebuilt the downloadable ZIP.

These changes fix the reproduced denial case. They do not establish that every possible cause of slow or frozen rendering on Windows has been eliminated.

## 6. Validation performed

| Check | Result |
| --- | --- |
| Production bundle, `npm run build` | Passed |
| Gameplay-rule tests, `npm test` | 3 passed |
| Initial browser smoke check | Page loaded, tour started, inventory opened/closed; no page errors |
| Standalone bundle served locally without external requests | Game started; mouse captured; inventory opened/closed |
| Movement regression with capture denied | Traversed two rooms; inventory and pause/resume worked; no page errors |
| Movement regression with normal capture | Traversed two rooms; inventory and pause/resume worked; no page errors |
| Rebuilt standalone bundle movement checks | Both capture scenarios passed |
| ZIP integrity and GitHub download comparison | Passed |
| Native Windows execution and direct local-file opening | Not verified |
| Desktop/mobile frame-rate targets | Not benchmarked |

The managed cloud browser blocked direct `file://` navigation. Browser validation therefore served the standalone HTML through a local HTTP server. This distinction matters when troubleshooting Windows-specific behavior.

## 7. Published download and Git history

[Download the movement-fixed ZIP](https://raw.githubusercontent.com/P-jojo/SURVIVAL-STICK-EVIL/7cd0f0ac0e40e84028a4b55be6610a0bc34f391e/downloads/Subject-09-Windows.zip)

| Commit | Published change |
| --- | --- |
| `e2aacd3` | Initial downloadable Windows browser prototype |
| `7cd0f0ac0e40e84028a4b55be6610a0bc34f391e` | Updated ZIP with movement and mouse-capture fixes |

Both commits were pushed to `main`. At the time this summary was created, those commits tracked the ZIP only. The source, project documentation and tests existed in the cloud workspace as untracked files; they had not been published to GitHub. This summary has not itself been committed or pushed.

## 8. How to play the download

1. Download the fixed ZIP using the link above.
2. Extract it into a new folder to avoid reopening an older copy.
3. Open `PLAY.html` with Chrome or Edge.
4. Click **ENTER THE FACILITY**.

| Control | Action |
| --- | --- |
| WASD | Move |
| Mouse | Look when capture is available |
| Arrow keys / hold right mouse and drag | Alternate camera control |
| Shift | Sprint |
| Space | Dash |
| Left click | Attack |
| Right click | Aim |
| E | Interact / collect / rotate mirror |
| I | Open or close inventory |
| H | Heal if a syringe is available |
| V | Switch camera |
| 1 / 2 | Select pipe / collected pistol |
| Escape | Pause or resume |
| Click scene while paused | Resume |

Find supplies, read the archive, rotate the chemical-storage mirror twice, and pass through the unlocked exit. A modern WebGL-capable desktop browser is required. The standalone package needs no npm installation, server or external assets.

## 9. Development commands

Run these from the source checkout, which must include the currently untracked source files:

```bash
npm ci --cache /tmp/npm-cache
npm test
npm run build
npm run dev -- --port 5173
```

With the development server running, the Linux browser regression command is:

```bash
CHROMIUM_PATH=/usr/bin/chromium node scripts/check-movement.cjs
```

To test the standalone bundle, serve its extracted directory locally and set `GAME_URL` to its PLAY.html URL. The test also supports Playwright's installed Chromium when `CHROMIUM_PATH` is omitted.

## 10. Remaining limitations and next work

- Production FBX/Blender assets, IK, facial blendshapes, cloth and ragdolls are not supplied.
- HUD and inventory are HTML overlays rather than true world-space 3D UI.
- Combat uses direction/range checks; robust wall occlusion and capsule traces remain unfinished.
- Advanced GI, volumetric ray marching, spatial audio, destructive environments and a cover system remain unfinished.
- Mobile/gamepad controls, performance budgets and Windows-specific validation remain outstanding.
- Preserve or commit the source checkout before relying on a fresh GitHub clone for development.
- Continue native Windows playtesting, especially pointer capture, focus changes and local-file execution.

See [the project README](../../README.md) for basic usage and [the design document](../DESIGN.md) for detailed feature scope.
