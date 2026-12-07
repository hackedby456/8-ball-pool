# BREAKPOINT — 3D Eight Ball Pool

A browser-based, **3D-only** eight-ball pool game. The play surface fills the screen, with an angled 3D camera, shaded numbered balls, wood rails, pockets, table lighting, and a compact match HUD.

## Table model preview

![Realistic billiard table model used as the wooden table reference](https://mint.gg/free-3d-models/billiard-pool-table.webp)

The game uses this licensed 3D asset as its table base, then builds the regulation-shaped playing bed, rails, pockets, and playable balls in Three.js.

## Play

### Quick setup

1. Download the repository or open it in GitHub.
2. Make sure `index.html` is in the project root.
3. Start a local web server from that folder (recommended because browser security rules can block JavaScript modules when opening an HTML file directly):

```bash
python3 -m http.server 8000
```

4. Open **http://localhost:8000** in Chrome.

Alternatively, enable GitHub Pages in **Settings → Pages**, select the `main` branch and root folder, save, and open the published Pages URL.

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
