# Whisker Wonderland · Kakoi Cat & Friends

Phase 7 · Mac map music · Full game · 19 December 2026

Phases 1–6 are approved. Phase 7 is in device review. See [QA.md](QA.md) for the iPad and iPhone tests, measured improvements and remaining checks.

This download is complete. Extract the entire ZIP into a fresh folder, keep its folders together and open **index.html** in a modern WebGL 2 browser. Wait for the progress bar to reach 100%, then tap **Play with sound** to start the map music and coastal ambience. Choose **Play without sound** for quiet play. Choose an island, Friends, Stickers or Free play. The game also works on an ordinary static web host under any folder. No installation, account, internet connection or build step is required for local play.

**toys.html** opens the optional interactive plush toy viewer. The game and viewer share the same toy models.

## Phase 7 changes

The world map and island previews share seven transparent felt illustrations in `resources/islands/`. Keep this folder alongside the other game resources. The routes, stories, sticker progress and original recordings are unchanged.

The 12 friend activities and Kakoi’s story now load their opening voice with the character. The player starts speech at zero and saves the music position separately. Music fades out during the instructions. On desktop, **Hear again** uses the MP3 player independently of the Web Audio mix. When the game is muted, the crossed-out speaker turns sound on and repeats the instruction.

The map opens before the 3D models load. Selecting a scene downloads its characters. If a model fails to load, choose Back to map and try again. On slower devices the game can lower the 3D drawing resolution and restore it when performance improves. Camera zoom still starts at 0.75×. The loading bar sits above the controls, and foreground scenery clears during the quiz.

On iPad and iPhone, Play with sound starts the preloaded music through a direct media player. The same player handles story dialogue, phonics and character recordings. It pauses the score during speech and resumes it afterward. Open Sound & motion from the map to test Kakoi’s voice or switch players. On Mac, the map plays the original Atlas MP3 directly when you select **Play with sound** with music enabled. It pauses while the tab is hidden or an activity is open. The game switches to Web Audio if playback stalls. The music button still remembers your preference.

## Speech and star reactions

Start Sunny’s story in Whisker Meadow to see her worried expression. Unfold the blanket to watch Kakoi speak. Their lips follow the timing and tonal changes of the recordings. Each character keeps the original closed smile at rest. The new mouth shapes run in the game through `scripts/expressions.js`. Standalone GLB files retain the original rig.

Collect the three trail stars to see the happy butterfly pose. Kakoi turns toward you after landing, celebrates briefly and continues along the path. The last star leads to the sound hunt. Tapping the flowers or fireflies in Alphabet Forest also triggers the happy pose.

## Sound loading

The map prepares two audio files at launch. Each screen requests its own music, ambience and speech as needed. A smaller progress bar appears when preparing new sounds. The story waits for narration to load. Tap **Retry sound** if a download fails or **Tap to resume sound** if the browser pauses playback. The music, nature and action switches keep their individual settings. Choosing Play with sound turns music back on if all three were off.

To check playback on a web host, add `?soundcheck` to the game URL. On iPad and iPhone the readout shows the current clip and playback position. With Web Audio it shows the audio context, current soundtrack and game output level. The peak during narration includes background sounds. It measures the mix inside the browser, without using the microphone.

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

## Earlier Phase 6 checks

Build 3 passed web and offline simulations for all 12 characters, the original smile, six other poses, speech and all three star reactions on both paths and in Alphabet Forest. Browser checks covered the picnic dialogue and the brook route through to the sound hunt.

In build 2 on desktop Safari and Chrome, a local web server delivered only Atlas and Coast at launch. After one click the map produced an audio signal. Opening Whisker Meadow and starting Sunny’s story switched the music and played the opening line. Simulations of web and offline play covered delayed and failed narration, retry, screen changes, both stories, character activities, settings, movement and progress. Phone and tablet speaker checks remain open.

## Project layout

- `index.html` and `toys.html` contain the page markup.
- `styles/` contains the game, storybook and toy viewer styles.
- `scripts/` contains the game logic, physics, controls, 3D scene, animation and audio. The Three.js runtime and its licence are in `scripts/vendor/`.
- `resources/models/` contains 12 losslessly compressed GLB characters with their textures and animations. The meadow and plush toys are generated by the scripts in `world.js`, `felt.js`, `stage.js` and `toys.js`.
- `resources/portraits/` contains the character portraits.
- `resources/audio/` holds the music, story narration and character MP3s.
- `resources/data/` holds the asset manifest, dialogue mapping, speech curves and music timings.

## Editing and deployment

When served over HTTP or HTTPS the site reads the shared character packs and native MP3, JPG and JSON files. To export the original GLBs for editing, run the optional command `python3 tools/export_models.py`. Both launch modes read the compressed files in `resources/models/`. To preview edits locally with Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1` from the folder containing this file and open http://127.0.0.1:8000/.

When opened directly from disk, browsers restrict access to binary and JSON files. The game uses generated data copies under `resources/offline/` for this mode. After editing models, audio or JSON, run `python3 tools/refresh_offline.py` to refresh these copies for direct opening. Updates to scripts, CSS, HTML and portraits take effect without rebuilding. Web-only deployments may omit `resources/offline/` and `tools/`.

Story progress and stickers use browser storage where available. They can be specific to a browser, origin or file location. Keep the previous game if you want to revisit progress saved there.
