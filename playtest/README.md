# The Drowned Hour — opening chapter slice

## Title screen

[Open the game](./). Select with Enter, click or touch. In two-switch mode Space moves the highlight; in one-switch mode Space or Enter selects as the highlight advances. The arrow keys also navigate. Escape returns from Settings or cancels a restart. Continue Game is available only for a valid save in this browser. Start New Game asks before replacing it and defaults to keeping progress. Use **Settings → Title screen** in a room to save and return here. Back to Hub opens the Switch Game Hub.

The [cover art and button plates](title/) are separate PNGs. The narrow cover is a second composition, not a crop. The four transparent plates contain icons; labels are live text. Snow, water, reflections, lamplight and paper run as a 24-second canvas loop in [title.js](title.js). Reduced motion leaves the cover still. The game doesn't fetch room art or sprites until play starts.

## Playtest

Play the first five animated locations: Arrival Pier, Harbour Office, Cable Cabinet Lane, Cable Office Counter and Exchange Test Bench. Edwin uses the accepted original Mudeater clothing. Each room has individually calibrated character scale from its own doorway or furniture. See the [character source credit](../prototype/v3/README.md).
This is a genuine playable browser adventure slice, not yet the AGS/ScummVM runtime. P01 (The impossible circuit) introduces the work order, named locations/objects, inventory, examining items, using one item on a hotspot, reversible walking, evidence in the notebook and the one-shot animated test result. It ends when Mabel confirms the result. P02 and the rest of Act I are not implemented yet.
Two-switch mode: Next moves the highlight; Select chooses. One-switch mode: wait for highlight and press the switch. Mouse/touch can choose scene objects, context verbs and inventory; right click examines a prop. In settings choose optional speech or reduced motion. The scan pauses while spoken dialogue is being read. Reduced motion displays the same printing result immediately; full motion can be skipped without penalty. Local save restores progress and location; new game requires confirmation.
Run `python3 -m http.server 8765` then open `http://127.0.0.1:8765/playtest/`. Unit: `node --test playtest/movement.test.cjs`. Browser: install Playwright then run `node playtest/browser.test.cjs` with server running. Browser checks emulate switch inputs; physical-switch and acoustic testing remain distinct.
The scene/action structure was informed by [Sorceress’s browser scene-loop article](https://sorceress.games/blog/click-how-to-make-a-point-and-click-adventure-browser-scene-loop-2026), adapted to the existing Kingsport animation renderer and switch interface. The production goal remains compatible AGS game data and semantic bridge; this prototype is a working slice to validate interactions and puzzle design.
