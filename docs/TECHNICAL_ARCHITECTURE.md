# Technical Architecture

## Current stack

- HTML: page structure and controls
- CSS: layout, responsive behaviour, visual styling
- Vanilla JavaScript: game loop, random encounters, controls
- Canvas 2D: forest rendering and simple animal drawings
- Browser download API: PNG snapshot export
- Hosting: GitHub Pages (static hosting)

No build step or backend is required.

## Runtime flow

```text
index.html
   ├── css/style.css
   ├── js/settings.js       # UI preferences (curtains, capture, lighting, night, control time)
   ├── js/daylight.js       # live clock, ?time= override, session time, mood palettes
   ├── js/sky-effects.js    # drifting day clouds and denser night stars
   ├── js/fireflies.js      # night blinking dots and the slow firefly group
   ├── js/water-optics.js   # optics-only pool leaves and surface ripples
   ├── js/weather.js        # weather weights, atmospheric effects and rain rings
   └── js/game.js
         ├── animal definitions and rarity weights
         ├── opening curtain reveal
         ├── random spawn selection
         ├── animation/game loop
         ├── Canvas scene and animal drawing
         ├── binoculars
         └── PNG capture/download
```

## Main implementation notes

- `index.html` contains the page shell, status labels, scene canvas, and controls.
- `css/style.css` handles desktop/mobile layout and presentation.
- `js/settings.js` reads and writes UI preferences only (curtains, camera capture sharpness, real-time lighting, night, and whether the clock can be set).
- `js/daylight.js` owns the live clock, optional `?time=HH:MM` override, the visit-only time picked from the clock, mood buckets, and palettes. `js/game.js` paints sky, sun, haze, shafts, and a soft wash from that palette.
- `js/sky-effects.js` draws soft drifting day clouds and denser night stars (with a light twinkle). `js/game.js` caches sky and forest separately so clouds sit between them.
- `js/fireflies.js` moves and draws night fireflies. `js/game.js` spawns them and keeps them out of predator flight and gatherings.
- `js/water-optics.js` draws the close-look pool leaves and surface ripples. `js/game.js` ticks them and shows them only in the magnified binoculars or camera pass.
- `js/game.js` advances weather once per frame, independently of lighting and encounters. `js/weather.js` draws from that shared state so the window, lens and PNG redraw agree. Animal reactions run once per visitor per spell. No weather state is saved.
- `js/game.js` currently contains the animal definitions, weighted selection, opening reveal, spawn timing, drawing functions, animation loop, binoculars, and capture behaviour.
- The canvas is resized to its displayed dimensions and uses a capped device pixel ratio.
- Animal appearances are generated in the browser. There is no server-side spawn system.

## Future maintainability

As the prototype grows, consider separating:
- Animal catalogue data
- Spawn/rarity logic
- Canvas scene rendering
- Animal-specific drawing/animation
- UI controls and capture logic

Do not split files just for the sake of abstraction. Keep the current small prototype easy to understand.

## Privacy and storage

The application must not save player records (sightings, captures, history, or profiles). UI preferences may be stored in `localStorage`: `ww_always_curtain_raised`, `ww_camera_hq_capture`, and `ww_control_time` (all default off), and `ww_realtime_lighting` and `ww_night_enabled` (both default on; store `0` when off). Do not store the chosen clock time. Do not introduce sessionStorage, IndexedDB, cookies, database writes, or analytics. The only intentional output from Capture is a PNG download initiated by the user.

## Hosting

GitHub Pages serves the static files. Use relative asset paths so the game works from a repository subpath. No environment variables or secrets are required.
