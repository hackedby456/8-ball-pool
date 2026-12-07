# BREAKPOINT — 8 Ball Pool

A full-screen browser pool game with two playable table views: **2D Classic** (overhead) and **3D Rotatable**. Play against a computer opponent or take turns with a friend on the same device.

## Start the game

1. Download or clone this repository.
2. Open a terminal in the project folder.
3. Start a local web server:

   ```bash
   python3 -m http.server 8000
   ```

4. Open **http://localhost:8000** in Chrome or another modern browser.

You can also publish the repository using GitHub Pages: open **Settings → Pages**, select the `main` branch and root folder, then save.

> The game loads Three.js as browser modules from jsDelivr, so an internet connection is needed. Opening through a local server is more reliable than double-clicking the HTML file.

## Choose a game

- **2D Classic:** flat overhead table that fills the play area.
- **3D Rotatable:** Three.js 3D table. Drag with the right mouse button to orbit the camera, scroll to zoom, and use a left-button drag on the table to aim.
- **Vs Computer:** play against the built-in basic bot.
- **Local 2 Player:** pass the same computer/device between players.

## Controls

| Action | 2D Classic | 3D Rotatable |
|---|---|---|
| Aim | Drag backward from cue ball | Left-click and drag backward from cue ball |
| Shoot | Release the drag or press **TAKE SHOT** | Release the drag or press **TAKE SHOT** |
| Rotate camera | Not applicable | Right-click and drag |
| Zoom | Not applicable | Mouse wheel / trackpad scroll |
| Reset aim | **RESET AIM** | **RESET AIM** |
| New game | **NEW RACK** | **NEW RACK** |

Shot power is controlled by how far you pull back from the cue ball. The cue is positioned behind the ball with a small clearance to avoid clipping through it.

## Technical details

- One-page HTML/CSS/JavaScript game.
- Three.js WebGL renderer for the 3D view.
- Procedural wooden table, felt, rails, pockets, cue and numbered balls; no downloaded table model is required.
- Canvas-based 2D view shares the same ball positions and game logic.
- Lightweight local collision and friction simulation.

The eight-ball rules and computer opponent are intentionally simplified. This is a playable browser prototype, not a tournament-grade physics or rules simulator.

## Files

```
.
├── index.html   # Complete game
└── README.md    # Setup, controls and project notes
```

## Credits

- [Three.js](https://threejs.org/) — MIT License: https://github.com/mrdoob/three.js/blob/dev/LICENSE
- Three.js modules are loaded from [jsDelivr](https://www.jsdelivr.com/).

