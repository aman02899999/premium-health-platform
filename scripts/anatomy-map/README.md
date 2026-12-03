# Body map images

The exercise-library body map (`src/components/hub/BodyMap.tsx`) shows renders of `public/anatomy/muscles.glb` + `bones.glb` (Z-Anatomy, CC BY-SA 4.0).

1. `NODE_PATH=$PWD/node_modules npx esbuild scripts/anatomy-map/render.js --bundle --format=esm --outfile=<dir>/bundle.js`, copy `public/anatomy/*.glb` to `<dir>/anatomy/`, add an `index.html` that loads `bundle.js`, serve `<dir>` on port 8765.
2. `node scripts/anatomy-map/shoot.cjs <out>`: writes front/back renders and flat-colour ID maps.
3. Trace each ID colour with OpenCV (`findContours` + `approxPolyDP`, epsilon 1), crop to the figure, and write `public/anatomy/map-{front,back}.webp` and `src/components/hub/body-map-paths.ts`.
