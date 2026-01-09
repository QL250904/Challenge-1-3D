 3D Racing Game

A simple 3D racing game prototype built with Three.js and Cannon.js.

## Features
- 3D Physics Simulation (Gravity, Collision, Vehicle Dynamics)
- Working Car Controller (WASD/Arrows)
- Lap Counting System
- Chase Camera
- HUD (Speed, Laps, Time)

## Setup
1.  Open the project folder.
2.  Serve the files using a local web server (e.g., VS Code Live Server, python http.server, or npm vite).
    *   Since this project uses ES Modules and Import Maps (CDN), you just need to serve `index.html`.
    *   If you have Python installed: `python -m http.server`
    *   If you have Node installed: `npx vite` (if setup) or `npx serve`.

## Controls
- **W / Up Arrow**: Accelerate
- **S / Down Arrow**: Brake / Reverse
- **A / Left Arrow**: Turn Left
- **D / Right Arrow**: Turn Right
- **Space**: Handbrake
- **R**: Reset Car Position

## Structure
- `index.html`: Entry point and UI.
- `src/`: Source code.
  - `main.js`: Bootstraps the game.
  - `Game.js`: Main game loop and scene management.
  - `Car.js`: Vehicle physics and control logic.
  - `Track.js`: Level design and collision boundaries.
