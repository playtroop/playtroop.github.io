# Lost Temple 3D — PlayTroop

A modular browser-based third-person 3D exploration prototype built with Three.js.

## Run
Open `https://playtroop.github.io/3d-adventure/` after GitHub Pages publishes the files. The page uses browser ES modules and an import map; no build step is required.

## Controls
- Desktop: WASD / arrow keys to move, mouse drag on touch-look area (mobile), Space to jump.
- Mobile: left virtual joystick to move, right-side drag area to rotate the camera, jump button.
- Press **Maceraya Başla** to request fullscreen. If the browser refuses fullscreen, the game continues in its tab.

## Structure
- `index.html`, `styles.css`: game shell and responsive HUD.
- `src/main.js`: startup, game loop and crystal objectives.
- `src/core/engine.js`: Three.js renderer, PMREM environment, shadows, ACES tone mapping and bloom.
- `src/core/scene.js`: camera, fog and lighting.
- `src/core/fullscreen.js`: Fullscreen API.
- `src/controls/input.js`: keyboard and touch controls.
- `src/player/player.js`: third-person player and follow camera.
- `src/world/world.js`: temple environment, crystals, portal and hazards.

## Graphics notes
The current baseline uses WebGL2 for broad browser compatibility, physically based Three.js materials, a generated PMREM studio environment, soft shadow maps, Unreal Bloom and ACES Filmic tone mapping. A dedicated WebGPU renderer path and downloadable HDRI/GLB art assets are not included in this first playable scaffold yet.
