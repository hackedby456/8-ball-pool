# BREAKPOINT — 3D Eight Ball Pool

A browser-based, **3D-only** eight-ball pool game. The play surface fills the screen, with an angled 3D camera, shaded numbered balls, wood rails, pockets, table lighting, and a compact match HUD.

## Play

Open **[index.html](./index.html)** in a modern browser.

For the most reliable experience, run it from a local web server (ES modules and browser security policies can behave differently when opening a file directly):

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

You can also enable GitHub Pages for this repository and open the published site.

## Controls

- **Aim:** click/touch the table and drag backward from the cue ball.
- **Shoot:** release the pointer, or use **TAKE SHOT**.
- **Power:** the length of your pull-back controls shot strength.
- **Reset Aim:** restores the default aim.
- **New Rack:** resets the current match.

## Game modes

- **Vs Computer:** play against a basic computer opponent.
- **Local 2 Player:** two people take turns on the same device.

The game uses a simplified eight-ball ruleset and lightweight local physics. It is a browser game prototype, not a tournament rules simulator.

## Technology

- Three.js WebGL renderer
- Three.js GLTFLoader for the external table asset
- Procedural 3D ball meshes and numbered ball textures
- Single-page HTML/CSS/JavaScript application

## 3D asset and credits

The wooden pool-table reference model is the **Billiard Pool Table** model from Mint:

- Model page: https://mint.gg/free-3d-models/billiard-pool-table
- Direct GLB asset: https://cdn.mint.gg/owned-artifacts/56b7b69d5ad2fd3aca1b833a62c5c1216b30857c423dbbb9dfc3f28a79f4fb3f
- License: **CC0 1.0 Universal** (public domain dedication; attribution is not required).

The playable felt surface, rails, pockets, balls, cue, lighting, and game logic are created in the project. The external model is loaded at runtime, so the browser needs an internet connection to retrieve it.

Three.js is distributed under the MIT License: https://github.com/mrdoob/three.js/blob/dev/LICENSE

## Repository layout

```
.
├── index.html   # Complete game
└── README.md    # This guide
```

## Notes

- Requires a WebGL-capable browser.
- An internet connection is needed for the Three.js modules and the external GLB model.
- If the external model cannot load, the game still creates its own procedural 3D table.
