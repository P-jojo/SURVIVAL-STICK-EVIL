# Survival Stick Evil

Two playable 3D stickman survival-horror prototypes set in underground research facilities.

| Build | How to play |
| --- | --- |
| **Subject 09** | [Play Subject 09 in your browser](https://satyam07ar.github.io/SURVIVAL-STICK-EVIL/) or [download the Windows ZIP](downloads/Subject-09-Windows.zip). |
| **Stickman: Biohazard (Subject 17)** | [Download the standalone HTML](Subject-17/Stickman-Biohazard.html), open it in a desktop browser with WebGL enabled, and click **Play**. It runs offline. |

## Subject 09

For local play, run `python Subject-09/serve.py` from the repository root and open `http://localhost:5173`. On Windows, you can also extract the ZIP and use its launcher. The local server requires Python 3.9 or later. See the [launcher instructions](Subject-09/LOCALHOST-README.txt) and the [game design notes](docs/DESIGN.md).

Use **WASD** to move, the **mouse** to look, **Shift** to sprint, and **Space** to dash. **E** interacts, **H** heals, **I** opens inventory, **V** switches camera, and **1 / 2** select the pipe or pistol. Left-click attacks and right-click aims.

## Subject 17

Find the knife and handgun, restore lab power, and escape through the freight elevator. The browser build includes a facility map, checkpoints, and the Warden and Breach Titan encounters.

Use **WASD** to move, the **mouse** to look, **Shift** to sprint, and **E** to interact. **1 / 2** select the knife or handgun, **R** reloads, **F** toggles the flashlight, **M** opens the map, and **Q** uses a medkit. Left-click attacks and right-click aims.

To build a portable Windows executable, run `npm install` and then `npm run build:subject17` from the repository root. The x64 executable is written to `dist/subject17/Stickman-Biohazard-Subject-17-0.1.0-Windows.exe`. The build downloads Electron and packaging tools the first time; the resulting game runs offline.

## Repository layout

| Path | Contents |
| --- | --- |
| [`Subject-09/`](Subject-09/) | Standalone Subject 09 release and local server launchers |
| [`Subject-17/`](Subject-17/) | Self-contained Stickman: Biohazard browser build |
| [`downloads/`](downloads/) | Subject 09 Windows and local-server ZIPs |
| [`src/`](src/), [`index.html`](index.html), [`style.css`](style.css) | Modular Subject 09 Vite prototype |
| [`tests/`](tests/), [`scripts/`](scripts/) | Gameplay rule tests and browser movement check |
| [`docs/`](docs/) | Game design notes and project history |

## Develop Subject 09

Use Node.js 22 or later. Run `npm ci`, then use `npm run dev` for the development server, `npm test` for gameplay rule tests, and `npm run build` for a Vite build. The modular source predates the standalone release's health and shield redesign. The hosted release is maintained on `gh-pages`.

For the browser movement check, start the development server and run `node scripts/check-movement.cjs` with Playwright Chromium installed. Set `CHROMIUM_PATH` to use an existing Chromium executable.
