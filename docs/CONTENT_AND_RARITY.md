# Animal Content, Herds, and Events

## Wildlife catalogue

The prototype includes these species and variants. Index `i` matches the array order in `js/game.js` and the URL gallery (`?test=1A&i=N`).

| i | Animal | Rarity | Spawn behaviour |
|---|---|---|---|
| 0 | Spotted deer | Common | Small group (2–4) |
| 1 | Wild boar | Common | Solo or pair (1–2) |
| 2 | Indian Gaur | Common | Small herd (2–4) |
| 3 | Sambar deer | Uncommon | Small group (2–3) |
| 4 | Indian peacock | Uncommon | Solo |
| 5 | Indian peahen | Common | Small group (1–3), no train, no dance |
| 6 | Asian Elephant | Rare | Solo (herds appear via events) |
| 7 | Gaur bull | Rare | Solitary large bull (1) |
| 8 | Great Indian hornbill | Rare | Flying across canopy |
| 9 | Indian grey hornbill | Rare | Flying across canopy |
| 10 | Ibis | Rare | Flying across canopy |
| 11 | Tiger | Very rare | Solo |
| 12 | Leopard | Very rare | Solo |
| 13 | Asian Elephant Tusk | Very rare | Solitary tusker |
| 14 | Sloth Bear | Very rare | Solo |
| 15 | Black Leopard | Ultra Rare | Solo melanistic leopard |
| 16 | Wild Dog | Rare | Small pack (2–4) |
| 17 | Indian hare | Common | Solo or pair (1–2) |
| 18 | Jungle babbler | Common | Binoculars or camera · small party (2–4) hopping on the ground |
| 19 | Indian grey mongoose | Uncommon | Binoculars or camera · solo, quick |
| 20 | Indian pitta | Rare | Binoculars or camera · solo on the ground |
| 21 | Malabar giant squirrel | Uncommon | Binoculars or camera · perched in the canopy, no walking |
| 22 | Indian muntjac | Uncommon | Solo or pair (1–2) |
| 23 | Ruddy mongoose | Uncommon | Binoculars or camera · solo, quick |
| 24 | Large grey babbler | Common | Binoculars or camera · small party (2–4) hopping on the ground |
| 25 | Hooded pitta | Rare | Binoculars or camera · solo, black head and green body |
| 26 | Orange-headed thrush | Uncommon | Binoculars or camera · perched in the canopy, no walking |
| 27 | Bonnet macaque | Common | Troop of 3–6 · about 70% on the ground, 30% in the canopy |
| 28 | Nilgiri langur | Rare | Troop of 2–4 · about 35% on the ground, 65% in the canopy |
| 29 | Hanuman langur | Very rare | Troop of 2–5 · about 40% on the ground, 60% in the canopy |
| 30 | Firefly | Common | Night only · 4–8 blinking dots, low in the clearing. A little larger through binoculars or the camera. Does not flee |
| 31 | Spotted owlet | Uncommon | Night only · binoculars or camera · perched on a leafy branch or the pool snag |
| 32 | Indian porcupine | Common | Night only · solo or small group (1–3). Banded quills; grazes, and the quills rattle when it walks or flees |
| 33 | Brown fish owl | Uncommon | Night only · binoculars or camera · larger than the owlet, floppy ear tufts, perched on a leafy branch or the pool snag |
| 34 | Common kingfisher | Common | Day only · binoculars or camera · perched only on the bare pool snag; periodically plunges into the water to fish; the window shows a splash, not the bird |
| 35 | Pied kingfisher | Uncommon | Day only · binoculars or camera · crested black-and-white kingfisher on the pool snag; flies out to hover in mid-air before plunging to fish; the window shows a splash, not the bird |
| 36 | Little cormorant | Common | Day only · perched on the pool snag spreading its wings to dry; visible as a dark silhouette with the naked eye, clear through binoculars or the camera |
| 37 | Mugger crocodile | Very rare | Day or night · adults approach from the right and alarm prey. A juvenile can bask alone (12% of visits) or with an adult on the half-submerged log, never the kingfisher snag. |

Tiger, Leopard, Black Leopard, and Wild Dog are predators (`predator: true`).

Ground monkeys flee with other prey. A monkey that spawned on a branch (`perch: true` on that visit) stays put, the same way the squirrel and thrush stay.

### Small wildlife (binoculars or camera only)

Entries marked `binocularOnly: true` are too small, or too high in the canopy, to make out with the naked eye. They keep their place in the scene, but are only drawn inside the binocular lens or the camera viewfinder.

- They do not use the regular spawn table. Every 12–24 seconds one small group may appear, up to 5 small animals at a time, and none arrive while a predator is in the clearing.
- Ground species always linger, and they arrive without any on-screen announcement. Aiming the lens or viewfinder at one shows its name and rarity.
- The Malabar giant squirrel and Orange-headed thrush perch on midground tree crowns (`perch: true`). They do not walk. The squirrel’s tail sways and its head bobs while it eats, then it fades as the aim moves toward the edge of the viewfinder and disappears when the optics move away. The thrush sits on a short branch in the same foliage and stays fully visible through the lens. The spotted owlet and brown fish owl are night only and use the same perch seats (including the pool snag). The common kingfisher, pied kingfisher, and little cormorant are day only and perch exclusively on the bare pool snag (`snagOnly: true`). The cormorant is visible from the window as a dark wing-drying silhouette (`silhouette: true`) and resolves into full detail through binoculars or the camera. While a kingfisher is fishing, the window shows only a splash on the pool (and the hint “A splash at the pool”), the same way a branch monkey shows only a leaf rustle. Drink splashes for other animals are still not drawn.
- Monkeys are not binoculars-only as a species. Each visit is either on the ground (visible, and it counts toward gatherings) or on a branch (drawn only through binoculars or the camera). A branch monkey leaves a soft rustle in that crown — moving leaves, no body — until you look through the lens. Two monkey groups do not share one seat: different trees, a tree plus the ground, or opposite sides of the clearing.
- They do not count toward gatherings, quiet periods, or the conditions for special events.
- Mongooses run from predators like other prey; the small birds stay. The squirrel, thrush, and owlet stay on their branches.
- Capture only identifies them when binoculars or the camera are up and the animal is inside the viewfinder.
- In the test gallery they are drawn without optics so they can be previewed.

To hide a species from play, set `hide: true` on its entry in `js/game.js`. Hidden entries are left out of spawning and the test gallery. There is no settings screen for this.

The small-wildlife settings (`BINOC_ZOOM`, `CAMERA_ZOOMS`, `SMALL_CAP`, lens size in `lensRadius`, camera frame in `viewfinderSize`) are near the top of `js/game.js`.

### Camera

The Camera button raises a rectangular viewfinder. Everything outside that frame is black. Zoom steps are 1.4×, 1.8×, 2.2×, 2.6×, and 3.0×. Aiming follows the mouse or a finger, and a higher zoom can still pan to the pool edges. The on-screen frame uses a still-camera overlay (brackets, AF reticle, battery, zoom, exposure scale). Binoculars-only wildlife is visible inside the frame. Capture while the camera is up (via the Capture button or by double-clicking the scene) downloads only the viewfinder, not the black surround or the HUD. Camera and binoculars cannot be up at the same time.

## Special wildlife events

Occasionally, when the clearing is quiet, a weighted rare event can occur instead of a standard spawn. Index `i` matches the array order in `js/game.js` and the URL gallery (`?test=1E&i=N`).

| i | Event | Rarity | Description |
|---|---|---|---|
| 0 | Indian peacock dancing | Rare | Day only · a peacock fans its iridescent ocelli train in a courtship display |
| 1 | Asian Elephant 10+ count | Rare | A family herd of 10–12 elephants crosses the glade together |
| 2 | Asian Elephant with Tusker 10+ count | Ultra Rare | A large elephant herd accompanied by bull tuskers |
| 3 | Bear with baby | Ultra Rare | A mother sloth bear followed closely by her cub |
| 4 | Flying lot of Ibis | Ultra Rare | Day only · a flock of 10–14 ibis gliding across the sky in formation |
| 5 | Tuskers fighting | Legendary | Two bull tuskers facing off and sparring with their ivory tusks |
| 6 | Leopard + Black Leopard | Legendary | A golden Indian leopard and a melanistic black leopard walking together |
| 7 | Wild Dog Pack Hunting | Very rare | A pack of 5–8 wild dogs chases 3–5 spotted deer across the clearing; other prey in view bolt too |
| 8 | Pair of hornbills | Rare | Day only · two hornbills (both great, or both grey) flying across the canopy together |
| 9 | Peafowl in the clearing | Common | Day only · one peacock with one to three peahens lingering in the grass (more frequent). The peahen has no train; dancing is a separate event |
| 10 | Monkeys playing on the ground | Common | A bonnet troop, sometimes with a langur, chasing and hopping in the grass |
| 11 | Canopy leaps | Common | Monkeys hop between branches of one tree, then sit. Bodies show through binoculars or the camera; the crown rustles with the naked eye |
| 12 | Relaxed clearing | Common | Deer, monkeys (ground and/or branch), and a peacock idle together (peacock skipped at night). Sometimes a boar or a gaur joins them |
| 13 | Calm clearing startled | Very rare | The same calm mix, then a tiger or leopard walks in and prey run. Branch monkeys stay |
| 14 | Fireflies drifting | Rare | Night only · a loose group of about 18–25 blinking dots drifts slowly. They do not flee |

The pack hunt can also start while prey animals are already in the clearing. The other events only start when the clearing is empty. A drink-and-climb monkey encounter is not in this version.

These are gameplay encounter labels and illustrative behaviours, not a scientifically validated wildlife distribution model.

## Behaviour

Animals walk in from the left, the right, or up out of the foreground vegetation, and leave by walking off-screen. Nothing fades in or out.

- **Linger (about 65% of ground animals):** walk to a spot in the clearing and spend time there grazing, drinking at the pool, sitting, resting, standing, or strolling, then leave by either side or down into the vegetation. Herds leave together. Newcomers often settle near animals that are already there.
- **Pass through (about 35%):** walk straight across the clearing, drifting a little nearer or deeper, and leave on the other side.
- **Birds:** hornbills, ibis, peafowl, and small day birds (babblers, pittas, thrush) appear only in day lighting, along with their events (dancing peacock, peafowl, hornbill pair, ibis flock). They do not spawn at night.
- **Predators:** when a tiger, leopard, black leopard, or wild dog steps into view, prey animals run for the nearest way out. Birds, peafowl, tuskers, branch monkeys, owlets, and fireflies stay where they are. Ground monkeys run with the deer. Prey do not walk in while a predator is on screen.
- **Fireflies:** only while the window mood is night. They are blinking dots (no body), a little larger through binoculars or the camera, and they do not count toward gatherings. Drawing and drift live in `js/fireflies.js`.
- **Spotted owlet and brown fish owl:** night only, perched, binoculars or camera. They do not flee. The fish owl is larger, with floppy ear tufts and a streaked breast.
- **Indian porcupine:** night only, groups of 1–3 in the clearing. It grazes and flees predators; the quills rattle as it moves.
- **Names:** a walk-in shows an atmosphere hint first. The species or event name appears once the lead animal is fully inside the window, not while it is still off the edge. Branch monkeys stay unnamed until they are fully inside the binoculars or the camera frame. Curtain openings and the test gallery may show the name at once.

### Gatherings

Gathering rarity is a **label only** (sighting banner and capture toast). It does not change predator flee, hunting events, or other animal behaviour. Binoculars-only wildlife never counts. The final tier is the **higher** of the two tables below.

**Species in view**

| Distinct species | Rarity shown |
|---|---|
| 5 or more | Rare |
| 8 or more | Very rare |

**Animals in view (headcount)**

| Animals | Rarity shown |
|---|---|
| 9 or more | Rare |
| 16 or more | Very rare |
| 30 or more | Legendary |

There is no gameplay limit on how many species share the clearing. A soft animal cap (~36) exists only to protect performance, high enough that a Legendary 30+ gathering remains possible. The busier the clearing, the less likely another group joins, so large gatherings stay uncommon.

The gathering rarity is used in the capture message when it is higher than the rarity of the nearest animal.

### Quiet periods

When the last animal leaves, the forest stays empty for a while:

| Empty for | How often | Label |
|---|---|---|
| 4–12 seconds | Most of the time | — |
| 22–40 seconds | Rare | Rare stillness |
| 45–70 seconds | Very rare | Very rare stillness |

All of these settings (linger chance, activity lists, crowd acceptance, quiet delays) are near the top of the behaviour section in `js/game.js`.

## Weather

After 60–120 seconds of clear play the game rolls a 35% chance of weather. A miss starts another clear interval. One spell lasts 35–65 seconds, including five-second fades, followed by another clear interval. The weights below are relative only to other weather, independent of wildlife encounters.

- 0 Windy (Rare, 4): stronger foliage movement and drifting leaves. Ground animals lean and favour walking.
- 1 Mist (Rare, 4): drifting fog; slower movement and quieter activities.
- 2 Rain (Very rare, 1.5): dimmer light and pool rings. Birds and drinkers leave, some animals seek cover, and canopy monkeys pause their leaps.
- 3 Storm (Very rare, 0.5): heavier rain, gusts and silent lightning. Prey may run for cover, fireflies disappear and new small visitors wait. Reduced motion disables the flash.

## Dev test gallery (not for regular play)

Use these URLs to preview every animal or event one by one (works on desktop and mobile):

- Animals: `index.html?test=1A` or `index.html?test=1A&i=N`
- Mugger previews: `?test=1A&i=37` shows an adult and juvenile; add `&water=1` for two adults, one mostly submerged, or `&young=1` for the juvenile alone. Adults take 14 seconds to crawl into place or nine seconds to swim in.
- Events: `index.html?test=1E` or `index.html?test=1E&i=N`
- Weather: `index.html?test=1W` or `index.html?test=1W&i=3&time=21:00` for a night storm. Use indices 0–3 above. Deer demonstrate reactions; each preview repeats until advanced. Animal and encounter galleries stay clear.
- Frozen clock and lighting: `index.html?time=HH:MM` (24-hour, e.g. `?time=21:30`). Invalid or missing `time` uses the real local clock. Can be combined with `test`. With Control time on, a time set from the clock replaces this for the visit; Now, or turning Control time off, returns to `?time=` or the live clock.

Tap the scene (or Capture) to advance to the next index. While the binoculars are up, tapping the scene aims the lens instead, so use Capture to advance. Normal play is unchanged when `?test=` is omitted.

In the gallery each animal walks in from the side (visible after a few seconds), lingers for about 40 seconds, leaves, and then walks in again.

## Rarity intent

- **Common**: Frequent enough to make the forest feel alive (often in small natural herds).
- **Uncommon**: Occasional discoveries.
- **Rare**: Noticeably infrequent sightings or special behaviours.
- **Very rare**: Memorable, exceptional solitary encounters.
- **Ultra Rare**: Once-in-a-while sightings and extraordinary group moments.
- **Legendary**: Signature dramatic wildlife spectacles, including a 30+ animal gathering.

## Current implementation

Rarity is represented by numeric weights on both the `animals` and `events` tables in `js/game.js`. Higher weights mean more frequent selection.

## Future content standards

When adding a species:
- Use a locally appropriate common name.
- Add scientific name only when verified.
- Document habitat/time/season preferences only when supported by reliable wildlife references.
- Keep rarity as a gameplay setting, not a claim about real-world conservation status.
- Do not imply that "rare in the game" means endangered in nature.
- Use licensed or original artwork/audio.
