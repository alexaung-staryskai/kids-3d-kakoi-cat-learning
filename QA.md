# Phase 7 · Release candidate 1

19 December 2026 · Whisker Wonderland

Phases 1–6 are approved. This build is ready for device review. The public game has not been updated.

## First check on iPhone

Use the hosted copy of this build in Safari. Open the game as a full webpage. Choose **Play with sound**. With Music enabled, the map should play Atlas immediately. From the map, tap the sliders beside Free play and select **Test Kakoi’s voice**. Kakoi should speak once and the map music should resume.

If either sound is missing, select **Use Web Audio** and listen to the map again. **Use iPhone audio** restores the direct player. The voice test always plays a real MP3 through the direct player. These controls appear on iPhone when sound is enabled. If they are missing, check which build is loaded.

1. In Whisker Meadow, open Sunny’s story. Listen for Sunny’s full first line, then tap Unfold the blanket and listen for Kakoi. The direct player pauses music for speech. Nature and action sounds still use Web Audio.
2. Test Hear again, mute and unmute. Switch apps, come back, resume the story and listen again. Repeat using the phone speaker with Silent Mode both on and off.
3. On the trail, collect three stars. Verify the happy celebrations, then listen for S, U and N. Finish the story and reload to check saved progress.
4. Repeat the opening on iPad and in iPhone Chrome. Check portrait, landscape, pinch zoom, interruptions, headphones and the phone speaker. Record the device, OS, browser, test result and any retry prompt.

The earlier iPhone build stayed silent after Silent Mode was turned off. The cause is unconfirmed. A physical iPhone and iPad were unavailable for this review. Playback timers and signal levels cannot confirm a speaker is audible.

## Results

| Check | Observation |
| --- | --- |
| Map startup | The local HTTP server logged 18,307,700 bytes of requested files for Phase 6 R3 and 1,905,118 bytes for Phase 7 R1. This compares unique file sizes up to the map on a fresh load. The map now requests zero GLBs and just two audio files. Character downloads start when a scene needs them. |
| Safari on macOS | With the iPhone player selected for testing, the media clock advanced for Atlas, Home and speech. The picnic soundtrack resumed after Sunny spoke. Kakoi’s next recording advanced to 3.8 seconds. |
| Chrome on macOS | A separate window showed the normal Web Audio mix for Atlas, Home and Picnic. The opening mix peaked at −2 dB. The picnic sampled 60 fps on this Mac. An earlier background tab had a blank display. |
| Browser layouts | Checked phone and tablet sizes across portrait and landscape from 320 × 568 through 1024 × 768. Checked the small-screen quiz, saved letter progress, story continuation and the new speaker controls. Viewport checks use a desktop browser. |
| Automation | All 14 suites passed in both hosted and direct-file simulations. Coverage includes 12 rigs, both stories, route and difficulty choices, 14 rewards, speech poses, stars, camera controls, missing files, retry and frame-rate adaptation. |
| Direct playback | Simulations verified the MP3 bytes and media clock with Web Audio absent, blocked playback, retry, mute, stale callbacks and resumed music. Browser checks covered direct voice playback and switching players. |

## Repeatable checks

Append `?qa` to the game URL for startup timing and the 3D frame counter. Append `?soundcheck` to inspect the player. The iPhone readout shows a clip and elapsed seconds. Web Audio shows the internal mix level. Use `?qa&soundcheck&phone` on desktop to exercise the iPhone code. No diagnostic records sound or sends telemetry.

The optional tests use Node 26.4.0 with sharp 0.35.6 and @napi-rs/canvas 0.1.100. With those packages available to Node, run `bash tools/qa/run.sh` from the extracted root. The tests use local assets, simulated browser APIs and a mock renderer. Expected errors for intentionally missing assets are followed by recovery checks. The final line should read ALL PASSED. The game itself needs none of these test dependencies.
