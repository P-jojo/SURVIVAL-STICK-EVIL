# Subject 09 — Survival Stick Evil
Playable procedural 3D survival horror prototype using Three.js and Vite.

## Current release
The deployable release is `Subject-09/PLAY.html`, including the 100 health / 100 shield HUD redesign and 12-damage enemies. Run `python Subject-09/serve.py` for local testing, or extract `downloads/Subject-09-Localhost.zip` on Windows and use its launcher. Python 3.9+ is required for the local server.

The modular Vite sources below are retained for development but predate the final single-file HUD redesign. Do not overwrite the release with a Vite rebuild until those changes are ported. GitHub Pages serves the standalone release from the `gh-pages` branch.

## Run
Node 22+ recommended. Run `npm ci --cache /tmp/npm-cache`, then `npm run dev`. Run `npm run build` for production and `npm test` for gameplay rule tests.

Enter the facility to capture the mouse. WASD moves, mouse looks, Shift sprints, Space dashes, right click aims, left click attacks, E interacts, V switches first/third person, H heals, I opens inventory, 1/2 selects pipe/pistol. Escape pauses/resumes gameplay. If mouse capture is unavailable, WASD still moves; arrow keys or holding the right mouse button rotate the camera. Click the scene to resume. Desktop keyboard and mouse required.

Find the syringe in Medical Bay, pistol and ammunition in Weapon Cache, read the archive, rotate the mirror twice in Chemical Storage, and escape through the unlocked gate. Green chemical danger lies along the eastern side of storage. Shield recovers after six seconds without damage. Death returns you to the awakening chamber.

The title menu offers a timed 180-second camera tour: 30 seconds awakening area, 60 exploration, 45 encounter area, 30 inventory, 15 puzzle. This is an automated overview, not a recorded demonstration of every requested animation or combat behavior.

See [design and technical specification](docs/DESIGN.md). This is a prototype, not a completed production game. No external model, texture or sound assets are needed. Optional Google Fonts have system fallbacks.

Movement regression check: start the dev server, then run `CHROMIUM_PATH=/usr/bin/chromium node scripts/check-movement.cjs` on Linux, or omit CHROMIUM_PATH with Playwright Chromium installed. The check exercises denied and normal mouse capture, movement between rooms, inventory and pause/resume.
