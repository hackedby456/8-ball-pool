# Breakpoint Pool Club

A simple browser-based 8-ball pool game with a classic green-felt table. Choose an overhead 2D view or the original perspective-style 3D view, then play against the computer or a friend on the same device.

## Run it

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

No build tools, package installation, or external 3D libraries are required.

## Game modes

- **2D Classic:** straight overhead view.
- **3D Table:** the original angled perspective view with shaded balls and a foreshortened table.
- **Vs Computer:** play against a simple computer opponent.
- **Local 2 Player:** take turns on the same device.

## Controls

- Drag away from the cue ball to aim and set shot power.
- Release to shoot.
- Use **SHOOT**, **RESET AIM**, and **NEW RACK** in the game panel.
- Use **SWITCH VIEW** to toggle between 2D and perspective view.

## Physics

The game uses a lightweight canvas-based ball simulation with ball-to-ball collisions, rail rebounds, friction, and pockets. Physics is calculated in multiple smaller substeps each animation frame to reduce balls passing through one another at high speed.

## Files

- `index.html` — complete game.
- `README.md` — setup and controls.
