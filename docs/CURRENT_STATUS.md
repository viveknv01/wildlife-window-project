# Current Status

Last updated: 2026-12-11

## Implemented

- Static responsive page
- Canvas-based illustrated forest with depth layering (hazy ridges, far canopy, uneven midground trees with bark and rooted trunks, treeline bushes, sunlit floor with leaf litter, grass and stones, the near shore of a large organic drink pool in the lower right with a muddy bank, live caustic water, a leafless tree standing in the water with bare branches, small in-water rocks, a half-sunk log, wet rings, and a faint branch reflection, a few stones on the grass, and foreground shrubs, ferns, and broad leaves that partially occlude animals)
- Ground animals stay off the pool and walk the grass above or beside it; drinkers stand on the upper bank. Foreground plants are kept off the lower-right water. Drink splashes are not shown in this version.
- The still parts of the scene are painted once per resize into sky and forest off-screen canvases; soft day clouds drift between them. Moving parts (pool caustics, shore foam, wet rings on the snag and in-water rocks, light shafts, motes on the open window, foliage sway, cloud drift, night star twinkle) are drawn every frame. Night stars are denser and live in `js/sky-effects.js`. Binoculars, the camera, and zoomed camera captures leave the drifting motes out.
- Through binoculars or the camera, the pool also shows drifting leaves and faint surface ripples, including a ring when an animal drinks at the bank. Those close-look details live in `js/water-optics.js`. The open window keeps the current water motion.
- One window view
- Live local clock in the header (no fake 08:15 loop). Clock, mood buckets, and palettes live in `js/daylight.js`. When Real-time window lighting is on, the window sky and light follow morning, midday, afternoon, and evening; overnight (19:00–05:59) stays morning unless Night through the window is on. Turning lighting off keeps the live clock and the original morning look. Night-only wildlife follows that same clock. Dev override: `?time=HH:MM`. Settings “Control time” (`ww_control_time`, default off) lets a tap on the clock set a time for this visit only; the chosen time is not stored. Changing that time clears the clearing and raises the curtain again, so the animals match the new hour. Turning it off returns to the live clock, or to `?time=` when that is in the URL.
- 37 animal/bird definitions across Common, Uncommon, Rare, Very rare, and Ultra Rare tiers, including Wild Dog packs, the Indian hare, Indian peahens in groups of 1–3, the Indian muntjac, three monkeys (bonnet macaque, Nilgiri langur, Hanuman langur) that may be on the ground or in the canopy, fireflies (night only), a spotted owlet and a brown fish owl (night only, perched, binoculars or camera), the Indian porcupine (night only, groups of 1–3), and pool-snag day birds (common kingfisher, pied kingfisher, and a wing-drying little cormorant)
- 13 species use the binoculars or camera: Jungle babbler, Large grey babbler, Indian grey mongoose, Ruddy mongoose, Indian pitta, Hooded pitta, a perched Malabar giant squirrel, a perched Orange-headed thrush, a common kingfisher, a pied kingfisher, a little cormorant (whose dark wing-drying silhouette is already visible from the window without optics), and at night a perched spotted owlet and brown fish owl. The kingfishers and cormorant sit only on the bare branches in the pool; the thrush and owls may sit on a leafy crown or on the pool snag; monkeys and the squirrel stay on the leafy trees. A monkey that chose a branch on that visit is also optics-only, with a leaf rustle you can see without the lens
- Natural small-herd spawning for Spotted deer, Sambar deer, Indian Gaur, and monkey troops, plus a rare solitary Gaur bull
- 15 special wildlife events (Common, Rare, Very rare, Ultra Rare, and Legendary), including monkeys at play, canopy leaps, a relaxed mixed clearing, that clearing startled by a predator, a peacock with peahens, a hornbill pair, dancing peacock, 10+ elephant herds, sloth bear with cub, ibis flocks, sparring tuskers, dual leopards, and Wild Dog Pack Hunting
- Natural behaviour: animals walk in and out of the scene (no fades); most linger to graze, drink at the pool bank, sit, rest, or stand, and some simply pass through
- Common-species spawn dampening: the same common animal is less likely to reappear for the next one or two spawn cycles
- Predator reactions: prey run when a tiger, leopard, black leopard, or wild dog appears; birds, peafowl, tuskers, and branch monkeys stay. Ground monkeys flee
- Sighting names wait until the animal is fully in the window (or fully in the lens for optics-only animals), so a walk-in from the edge is not named while it is still off-screen
- Several species can share the clearing; gathering labels use species count (5+ Rare, 8+ Very rare) and animal headcount (9+ Rare, 16+ Very rare, 30+ Legendary), taking the higher tier; binoculars-only wildlife is excluded; predator flee and events are unchanged
- Deliberate quiet periods, with rare longer empty spells (up to about 40 s, very rarely up to about 70 s)
- Detailed procedural Canvas illustrations and animations per species (walking legs, stripes/rosettes/spots, gaur white stockings and horns, hornbill casque, curved ibis bill, peacock fanned train), with shaded coats, soft ground shadows, darker far-side legs, hooves, eye highlights, whiskers, fur, and skin folds
- Binoculars: a toggle button raises a round lens that magnifies 2.2× and follows the mouse or a dragging finger; the rest of the window dims
- Camera: a toggle raises a rectangular viewfinder with a fully black surround, zoom steps from 1.4× to 3.0×, and the same aim control. Zoomed aiming can reach the pool edges, including the snag in the lower-right water; the frame may sit nearer the canvas edge. The frame shows still-camera HUD (corner and focus brackets, AF reticle, battery, live zoom, exposure scale). Binoculars-only wildlife shows inside the frame. Capture while the camera is up (button or double-click on the scene) downloads only the viewfinder, without the HUD
- Capture downloads a PNG named for the sighting plus the local date and time, and identifies either the active event or the nearest animal/herd. With binoculars up, the photo keeps the round lens framing and only animals inside the lens are identified. With the camera up, the file is cropped to the viewfinder
- Forest-window favicon (`assets/icons/favicon.png`), and a service worker that caches the page, styles, scripts, and icon after one visit on HTTPS or localhost so the game can be opened offline. System fonts only; no external font request. The cache stores the app shell, not sightings or captures
- Any species can be kept out of play by setting `hide: true` on its entry in `js/game.js` (no settings UI)
- Dev-only URL gallery for testing (not normal play): `?test=1A` cycles animals, `?test=1E` cycles events; optional `&i=N` starts at index N; tap scene or Capture to advance. Full index lists are in [`CONTENT_AND_RARITY.md`](CONTENT_AND_RARITY.md). `?time=HH:MM` freezes the clock and lighting evaluation
- Opening curtains: on each visit the window starts covered and the fabric raises smoothly. The clearing may already hold wildlife (often empty, sometimes a normal group, and on a lucky roll a Rare or rarer event). Animals are placed in frame, not walking in from off-screen
- Settings (footer): “Always raise curtains on open” (`ww_always_curtain_raised`, default off), “Sharper camera captures” (`ww_camera_hq_capture`, default off), “Real-time window lighting” (`ww_realtime_lighting`, default on), “Night through the window” (`ww_night_enabled`, default on), and “Control time” (`ww_control_time`, default off). Those are the only values stored. The chosen clock time, sightings, and captures are still not saved. The test gallery skips the curtain
- Mobile Full view (small or touch screens): the window fills the display, the page does not scroll, and the header, observation text, footer, and forest labels hide. The browser is asked to turn sideways. Binoculars, camera, capture, and close sit on the picture and appear only after a touch, then fade. Zoom joins them while the camera is up. Full view is not stored. iPhone Safari cannot force landscape; the picture still fills the screen

## Known limitations

- Animal art is procedural Canvas vector drawing rather than external sprite sheets.
- No sound effects or ambient audio yet.
- No simulated weather beyond soft day clouds and night stars. Time-of-day lighting is v1 mood buckets. Day birds and bird events stay off at night; fireflies, the spotted owlet, the brown fish owl, and the Indian porcupine are night-only. No moon-phase tint or torch yet.
- No persistent collection, player history, or records (by design). Five UI preferences may be stored locally: curtains already raised, sharper camera captures, real-time window lighting, night through the window, and whether the clock can be set. The chosen time is kept only for the visit.
- Rarity weights and behaviour settings are configured in `js/game.js`.
- Sitting poses are still a simple tuck; deer, gaur, elephant, and tiger lower the head or neck for graze/drink, while other species still lean. No full species-specific chewing animation yet.
- Small optics birds (babblers, pittas, thrush) use distinct stance, crest, and bill shapes under magnification.
- Behaviour was checked with a headless simulation and in a desktop browser at narrow width; mobile pathing around the pool and downward foliage exits was fixed after a stuck-centre report. Binocular aiming by touch was checked with simulated touch events only.
- Through the binoculars the whole scene is drawn twice per frame (dimmed window plus magnified lens); frame rate on lower-end phones has not been measured.
- Mobile Full view can ask Android Chrome to turn sideways. iPhone Safari keeps the filled screen and leaves rotation to the player.
- The downloaded capture is the rendered scene canvas. With the camera raised the framed patch is redrawn without the HUD. If “Sharper camera captures” is on, that patch is redrawn up to about 1600px on the long side; if that fails, the normal-density crop is used. Binocular captures stay a crop of the lens.

## Next recommended tasks

1. Test the game in Chrome desktop and mobile browsers.
2. Tune spawn intervals, herd sizes, linger times, crowd acceptance, and event cooldowns based on playtesting.
3. Add optional ambient forest audio only after sourcing or creating properly licensed sounds.
