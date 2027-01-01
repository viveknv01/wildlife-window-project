# Roadmap

The roadmap is staged. Do not implement later-stage ideas unless the project owner asks for them.

## Stage 1 — Playable prototype (current)

- [x] One jungle environment
- [x] One window/view
- [x] Morning/daytime atmosphere (live clock; lighting moods in Stage 3)
- [x] 10–15 animal/bird entries
- [x] Random appearances
- [x] Basic movement
- [x] Zoom (now an aimable binocular lens instead of whole-canvas zoom)
- [x] PNG screenshot download
- [x] Basic rarity weights
- [x] Responsive browser layout
- [x] Mobile full view: the window fills the screen, and binoculars, camera, capture, close, and a top-right refresh appear only after a touch
- [x] Improve natural-looking animal silhouettes and movement
- [x] Curtain-raise opening; wildlife (including rare events) may already be in view
- [x] Settings: always start with curtains raised (local preference only, default off)
- [x] Offline browser use after one online visit (service worker; system fonts)
- [ ] Add gentle background ambience (only with properly licensed/original audio)
- [x] Test on real mobile browsers and fix issues (mobile pool-bypass pin and downward foliage exit pathing fixed in simulation / narrow viewport)

## Stage 2 — Better observation

- [x] More convincing animal movement and idle behaviours
- [x] Different movement styles per species
- [x] Better depth/occlusion so animals can hide behind foliage
- [ ] Optional animal sound cues
- [x] Better capture feedback and camera framing
- [x] Binoculars: toggle button, round lens aimed by mouse or finger
- [x] Small wildlife visible only through binoculars or the camera (babbler, mongoose, pitta)
- [x] Malabar giant squirrel perched in the canopy (binoculars or camera; fades as the aim moves away)
- [x] Monkey troops on the ground and in the canopy (bonnet macaque, Nilgiri langur, Hanuman langur)
  - Ground visits are visible and flee from predators; branch visits stay and show only as a crown rustle until optics
  - One troop per seat (different trees, tree plus ground, or opposite ground edges)
  - Events: playing on the ground, same-tree canopy leaps, a relaxed mixed clearing, and that clearing startled by a predator
  - Species and event names wait until the animal is fully in view
  - Come-down-to-drink-then-climb is later, not in this version
- [x] Richer procedural forest and animal art (shading, texture, detail)
- [x] Pool as the near edge of a large organic water body in the lower right, with live caustics; land-only pathing on the grass
- [x] Leafless tree standing in the pool, with bare bird perches, in-water rocks, a half-sunk log, wet rings, and a faint branch reflection
- [x] Mugger crocodiles approaching from the right on shore or in water, with paired or solo juvenile sightings on the log
- [x] Optics-only pool details: drifting leaves and surface ripples through binoculars or the camera, including drink rings at the bank
- [x] Species head/neck drop for gaur, elephant, and tiger drink/graze (deer already had this)
- [x] Distinct babbler / pitta / thrush optics silhouettes (crest, stance, bill)
- [x] Smaller optics birds, owls, kingfishers, and cormorant through the lens
- [x] Kingfisher fishing splash visible from the window (bird stays optics-only), with “A splash at the pool”
- [x] Uneven midground tree spacing and a secondary rock-shelf landmark by the pool
- [x] Soft anti-repeat dampening for common species across one or two spawn cycles
- [ ] Improve performance on lower-end phones

## Stage 3 — Environment variation

- [x] Day-to-evening transition (v1: real local time, mood buckets, optional night look, lighting kill switch)
- [x] Layered woodland, directional light through the canopy, and pool reflections that follow the sun and moon
- [x] Control time (default off; tap the clock to set a time for this visit only)
- [ ] Night scene (later)
  - Moon phase tinting night color
  - [x] Night animals / optics-only night wildlife (v1: fireflies, perched spotted owlet and brown fish owl, Indian porcupine; day birds and bird events stay off at night)
  - Fully dark night option and softer moonlight option
  - [x] Fireflies: common blinking dots at night, plus a rare slow group. A larger, rarer cloud can still come later
  - [x] Owl: spotted owlet on a branch, binoculars or camera only (torch spotting can still come later)
  - Night binoculars: area outside the lens is fully black (stronger than daytime dimming)
- [x] Weather variation
  - [x] Soft day clouds and denser night stars (v1 sky effects)
  - [x] Day and night wind, mist, rain and storms with visual lightning, animal reactions and a weather gallery
- [ ] Seasonal variation
- [ ] Torch/night-vision mechanics (later)
  - Optional aimable torch beam for spotting
  - Eye-shine (deer and other night animals) when the beam catches them — natural reflection, not a HUD marker
  - Some animals flee when lit by the torch; spotted deer, gaur, and boar stay calmer / do not bolt from the beam alone
  - Keep the feel observational and calm; torch is for spotting, not chasing

## Stage 4 — Deeper wildlife behaviour

- [x] Idle activities (grazing, drinking, sitting, resting) and walk-in/walk-out entrances without fades
- [x] Prey flee when a predator appears
- [ ] Animal awareness and disturbance reactions (beyond predator flight; includes torch-light disturbance from Stage 3)
- [ ] Alarm calls
- [ ] Species-specific habitat and time preferences
- [x] Group sightings and animal interactions
- [x] Carefully designed rare encounter events

## Explicitly not planned yet

- Player accounts or saved progress
- Persistent photo album inside the game
- Leaderboards or competitive scoring
- Admin panel or cloud-controlled animal spawn settings
- Multiple habitats

Revisit these only if the product owner changes the scope.
