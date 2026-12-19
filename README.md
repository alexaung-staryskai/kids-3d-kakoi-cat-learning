# Whisker Wonderland · Kakoi Cat & Friends

Phase 6 · Review build 1 · 19 December 2026

Phases 1–5 are approved. Phase 6 is ready for review. Phase 7 covers independent device testing and optimisation.

Extract the entire ZIP, keep its folders together and open **index.html** in a modern WebGL 2 browser. The game opens on the world map. Choose an island, Friends, Stickers or Free play. The game also works on an ordinary static web host under any folder. No installation, account, internet connection or build step is required for local play.

**toys.html** opens the optional interactive plush toy viewer. The game and viewer share the same toy models.

## Phase 6 highlights

- On the map, use the sliders beside Free play to open Sound & motion. Music, nature sounds, action sounds and extra motion have their own switches. Sound mutes everything. Set the other three audio switches to Off to hear dialogue alone. Settings are stored in the browser.
- Try Alphabet Forest → Helping paw → Kakoi’s story → Fireflies. The forest changes to twilight, lights flicker and the gate opens when Kakoi says “please”. Notice how the friends turn and listen to one another. The flowers route plays in daylight.
- In Sunny’s story, take the brook path to hear the water. Listen for the music and nature sounds to soften during speech. The original character recordings and phonics takes are unchanged.
- In Free play, try walking, running, jumping and finding the butterfly. Watch the shifting canopy shadows, swaying plush leaves, soft highlights, petals and hearts. Extra motion turns off decorative effects while keeping essential actions visible.
- Three original pieces accompany activities, the firefly route and the shared ending. Their MP3s are Paws, Lanterns and Together under `resources/audio/music/`. The four stereo backgrounds under `resources/audio/ambience/` are Coast, Grove, Night and Brook. All are synthesised. The browser plays short interactive effects locally.
- `scripts/presentation.js` handles lighting effects, reactions and celebrations. `scripts/soundscape.js` manages ambience, effects and preferences. `styles/presentation.css` contains transitions and map details. The optional music source in `tools/compose_phase6.cjs` needs Node and FFmpeg only to regenerate the new audio. Run it from the site root, then refresh the offline cache.

## Where to start

- Whisker Meadow opens the approved Sunny story. Reach the last page to open Kakoi’s story. Tap the strawberry to add it to your stickers.
- To go straight to the new content, select Alphabet Forest and play Helping paw. Offer to help Kakoi’s friend, then choose Kakoi’s story.
- In The Missing Magic Words, follow flowers or fireflies, ask Lord Velvet Fang to open the gate, thank him for the page and invite him to read. A kind choice changes what happens on screen. Try again as often as you like.
- Pictures adds visual clues. Sounds lets you hear both choices before selecting Say it! Reading asks for the missing words. No microphone is used. Use the speaker button to hear a prompt again and Pause to take a break.
- Each of the 12 friend activities earns a portrait sticker. The two story stickers bring the total to 14. Replaying earns no duplicates. The forest page remembers the last completed route. Short activities restart when you leave them. The two full stories have separate checkpoints.
- All seven destinations have playable activities. The five destinations beyond the meadow and forest use the same forest stage for short games. Their full episodes and separate 3D worlds remain planned.

## What changed in Phase 5

- The map, activities and branching story are in `scripts/islands.js`, `scripts/adventure.js` and `scripts/forest.js`. Their styling is in `styles/adventure.css`.
- The new voice lines use the original cast settings and 48 Hz mouth animation curves. The spoken text is listed in `resources/dialogue.json`. The new scores are Across the Button Sea, Fireflies in the Ferns and An Invitation to Read.
- Progress is stored locally under `whisker.phase5.1`. The original Sunny save keys are unchanged. A new file location may have separate storage, so Helping paw also unlocks the second story on a fresh device.

## Review checks

Hosted and direct-file simulations covered both episodes, all 12 character activities, both routes at each learning level, 14 stickers, sound selection, settings, animation, movement and saved progress. Live browser testing covered desktop and phone-size layouts, the full firefly route, the start of Sunny’s story, free play and restoring settings after reload. The new audio files passed decoding and signal checks. Final listening on phone and tablet speakers and on-device performance testing remain open.

## Project layout

- `index.html` and `toys.html` contain the page markup.
- `styles/` contains the game, storybook and toy viewer styles.
- `scripts/` contains the game logic, physics, controls, 3D scene, animation and audio. The Three.js runtime and its licence are in `scripts/vendor/`.
- `resources/models/` contains 12 rigged GLB characters with their textures and animations. The meadow and plush toys are generated by the scripts in `world.js`, `felt.js`, `stage.js` and `toys.js`.
- `resources/portraits/` contains the character portraits.
- `resources/audio/` holds the music, story narration and character MP3s.
- `resources/data/` holds the asset manifest, dialogue mapping, speech curves and music timings.

## Editing and deployment

When served over HTTP or HTTPS the site reads the native GLB, MP3, JPG and JSON files. To preview edits locally with Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1` from the folder containing this file and open http://127.0.0.1:8000/.

When opened directly from disk, browsers restrict access to binary and JSON files. The game uses generated data copies under `resources/offline/` for this mode. After editing models, audio or JSON, run `python3 tools/refresh_offline.py` to refresh these copies for direct opening. Updates to scripts, CSS, HTML and portraits take effect without rebuilding. Web-only deployments may omit `resources/offline/` and `tools/`.

Story progress and stickers use browser storage where available. They can be specific to a browser, origin or file location. Keep the previous game if you want to revisit progress saved there.
