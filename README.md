# Breakpoint Pool Club

A browser-based 8-ball pool game with two views: a real 3D table with a rotatable camera, and a classic overhead 2D table. Play against the computer or take turns with a friend on the same device.

## Run it

Open `index.html` in a modern browser. The 3D mode loads Three.js modules from jsDelivr, so an internet connection is required.

## Modes

- **2D Classic:** overhead table view.
- **3D Rotatable:** a Three.js table with a camera you can orbit and zoom.
- **Vs Computer:** play against the built-in basic bot.
- **Local 2 Player:** pass the same device between players.

## Controls

| Action | 2D | 3D |
|---|---|---|
| Aim | Drag backward from cue ball | Left-click and drag backward from cue ball |
| Shoot | Release or press Take Shot | Release or press Take Shot |
| Rotate camera | — | Right-click and drag |
| Zoom | — | Mouse wheel / trackpad |
| Reset aim | Reset Aim | Reset Aim |
| New rack | New Rack | New Rack |

## Physics

Ball movement includes friction, rail rebounds, pockets, and ball-to-ball collisions. The 3D physics uses multiple smaller simulation steps per frame to reduce balls passing through one another.

## Files

- `index.html` — game and all rendering/physics code.
- `README.md` — setup and controls.

## Credit

[Three.js](https://threejs.org/) is used for the 3D renderer and OrbitControls.
