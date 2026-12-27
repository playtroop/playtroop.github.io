# Lost Temple 3D — PlayTroop

A modular browser-based third-person 3D exploration prototype built with Three.js.

## Run
Open `https://playtroop.github.io/3d-adventure/` after GitHub Pages publishes the files. The page uses browser ES modules and an import map; no build step is required.

## Controls
- Desktop: WASD / arrow keys to move, mouse to rotate the camera, Space to jump.
- Mobile: left virtual joystick to move, right-side drag area to rotate the camera, jump button.
- The start screen requests fullscreen; if the browser refuses, the player can continue in window mode.

## Structure
- `index.html`, `styles.css`: game shell and responsive HUD.
- `src/main.js`: startup, game loop and crystal objectives.
- `src/core/engine.js`: renderer, procedural PMREM environment, ACES tone mapping, PCF soft shadows, bloom and adaptive resolution.
- `src/core/scene.js`: camera, fog and physically balanced lighting.
- `src/core/fullscreen.js`: Fullscreen API.
- `src/core/gameLoop.js`: delta-time animation loop.
- `src/controls/input.js`: keyboard and touch controls.
- `src/player/player.js`: third-person player and follow camera.
- `src/world/world.js`: temple environment, crystals, portal, hazards and animated GLSL water.

## Graphics pipeline
- ACES Filmic tone mapping with exposure tuning.
- Physically based lighting and materials.
- Procedural `RoomEnvironment` filtered through `PMREMGenerator` for image-based environment lighting.
- `PCFSoftShadowMap` with a directional sun shadow.
- `EffectComposer` with thresholded `UnrealBloomPass` and final output pass.
- Custom animated GLSL shader for the water surfaces.
- Adaptive render scale: sustained low frame rates lower pixel ratio and bloom cost; sustained headroom gradually restores quality.

The current build uses WebGL for broad browser compatibility. A dedicated WebGPU renderer path and external HDRI/GLB art assets are not included.
