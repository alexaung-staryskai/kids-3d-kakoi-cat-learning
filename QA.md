# Phase 7 · Mac map music

## Mac verification

The production map showed Music on but was silent in an existing Safari tab. Fresh launches could play normally. The exact cause of the intermittent silence was not established.

On the updated local build, audio captures confirmed the map melody in macOS Safari and Google Chrome after Play with sound. Safari resumed after a tab switch and Chrome resumed after turning music off and back on. All 44 automated runs passed, including the Mac music checks for blocked playback, media errors, mute and transitions to island activities. The previous phone and tablet player is unchanged. The owner confirmed iPhone and iPad audio was working before this change.

To inspect playback locally, append `?soundcheck` to the URL. On a Mac the map displays the Atlas playback time. If the direct player fails, the Web Audio meter appears instead.

## Previous island dialogue release

## Opening dialogue and replay

The shared player could apply a pending map music seek to the following voice. In the live browser an offset of 5.76 seconds skipped a 4.80-second line. The game now waits for track metadata before seeking music. Speech and replay always start at zero.

All 12 activities were checked in the browser using the desktop and direct media paths. The audio meter showed playback for each prompt and replay. Output recordings confirmed speech for Tea time, Lion lift and Cookie sharing. Physical iPhone and iPad testing is still open.

The 44 automated runs cover hosted and extracted-file modes. The island tests simulate iPhone, iPad, desktop-identity iPad, Mac and touch PC. They check the selected audio bytes, zero start, in-progress replay, completed replay, score recovery, pause and resume, both story openings, and a failed hosted voice request recovered from the included copy.

For device review, choose Play with sound, let the map play for at least eight seconds and open a friend activity. Check the first word, then tap Hear again during the line and once more after the music returns.

## Previous release candidate 2 notes

19 December 2026 · Whisker Wonderland

Phases 1–6 are approved. This build is ready for device review. The public game has not been updated.

## First check on iPad

Use the hosted copy of this build in Safari. Open the game as a full webpage. Choose **Play with sound**. With Music enabled, the map should play Atlas immediately. From the map, tap the sliders beside Free play and select **Test Kakoi’s voice**. Kakoi should speak once and the map music should resume.

If either sound is missing, select **Use Web Audio** and listen to the map again. **Use iPad audio** or **Use iPhone audio** restores the direct player. The voice test always plays a real MP3 through the direct player. These controls appear on iPad and iPhone when sound is enabled. If they are missing, check which build is loaded.

1. In Whisker Meadow, open Sunny’s story. Listen for Sunny’s full first line, then tap Unfold the blanket and listen for Kakoi. The direct player pauses music for speech. Nature and action sounds still use Web Audio.
2. Test Hear again, mute and unmute. Switch apps, come back, resume the story and listen again. Repeat using the built-in speaker with Silent Mode both on and off.
3. On the trail, collect three stars. Verify the happy celebrations, then listen for S, U and N. Finish the story and reload to check saved progress.
4. Repeat the opening on iPhone and in iPad Chrome. Check portrait, landscape, pinch zoom, interruptions, headphones and the built-in speaker. Record the device, OS, browser, test result and any retry prompt.

R1 device feedback confirmed sound on iPhone and reported silence on iPad. R2 selects the same direct player on iPad, including when Safari identifies the tablet as a Mac with multitouch. Physical iPad speaker confirmation remains open.

## R2 verification

All 34 runs passed across hosted and direct-file simulations. The audio tests cover iPhone, iPad, an iPad using a desktop browser identity, Mac and a Windows touch PC. Desktop Safari with the iPad test flag exercised map playback, Kakoi’s voice test, switching both ways, Sunny’s opening, resumed music and Hear again. These checks verify the playback clock and controls. They cannot confirm an audible speaker.

Extract this complete download into a new folder and open index.html. The 12 character packs are shared by local and hosted play. Each model matches the original GLB byte for byte.

## Earlier results from R1

| Check | Observation |
| --- | --- |
| Map startup | The local HTTP server logged 18,307,700 bytes of requested files for Phase 6 R3 and 1,905,118 bytes for Phase 7 R1. This compares unique file sizes up to the map on a fresh load. The map now requests zero GLBs and just two audio files. Character downloads start when a scene needs them. |
| Safari on macOS | With the iPhone player selected for testing, the media clock advanced for Atlas, Home and speech. The picnic soundtrack resumed after Sunny spoke. Kakoi’s next recording advanced to 3.8 seconds. |
| Chrome on macOS | A separate window showed the normal Web Audio mix for Atlas, Home and Picnic. The opening mix peaked at −2 dB. The picnic sampled 60 fps on this Mac. An earlier background tab had a blank display. |
| Browser layouts | Checked phone and tablet sizes across portrait and landscape from 320 × 568 through 1024 × 768. Checked the small-screen quiz, saved letter progress, story continuation and the new speaker controls. Viewport checks use a desktop browser. |
| Automation | All 14 suites passed in both hosted and direct-file simulations. Coverage includes 12 rigs, both stories, route and difficulty choices, 14 rewards, speech poses, stars, camera controls, missing files, retry and frame-rate adaptation. |
| Direct playback | Simulations verified the MP3 bytes and media clock with Web Audio absent, blocked playback, retry, mute, stale callbacks and resumed music. Browser checks covered direct voice playback and switching players. |

## Repeatable checks

Append `?qa` to the game URL for startup timing and the 3D frame counter. Append `?soundcheck` to inspect the player. The iPad and iPhone readout shows a clip and elapsed seconds. Web Audio shows the internal mix level. Use `?soundcheck&ipad` or `?soundcheck&phone` on desktop to exercise the corresponding player. No diagnostic records sound or sends telemetry.

The optional tests use Node 26.4.0 with sharp 0.35.6 and @napi-rs/canvas 0.1.100. With those packages available to Node, run `bash tools/qa/run.sh` from the extracted root. The tests use local assets, simulated browser APIs and a mock renderer. Expected errors for intentionally missing assets are followed by recovery checks. The final line should read ALL PASSED. The game itself needs none of these test dependencies.
