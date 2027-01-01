# Harbour · The Drowned Hour

Seventeen animated Kingsport backgrounds. The current stills are in [art](art/). The script and preview are alongside this file. This is an art preview, not the playable adventure.

| Room | Ambient motion |
| --- | --- |
| R01 · Arrival Pier | Harbour reflections, small waves breaking against the pilings, snowfall and lamplight |
| R02 · Harbour Office | Stove flames and reflected firelight, snow outside, water beyond the glass |
| R03 · Cable Office Counter | Drifting snow, streetlamp, pendant and counter glow |
| R04 · Exchange Test Bench | Dust in lamplight, winter street through glass |
| R05 · Cable Cabinet Lane | Chimney smoke, meltwater ripples, snow and reflected gaslight |
| R06 · Hospital reception | A work order lifts at its corner; vapour rises behind glass, with snow and moving water beyond |
| R07 · Hospital switchboard | A weighted patch lead sways as the light changes through frosted glass and reflects on the floor |
| R08 · Ward corridor | A draught moves the linen curtain; a cloud passes over the tiles, with snow and waves outside |
| R09 · Town clock chamber | Pendulum and escapement drive brass gears; the shadow sweeps the clock light, with water and snowfall beyond |
| R10 · Newspaper counter | The flywheel drives the press and paper feed behind glass. A pinned proof lifts at its loose edge |
| R11 · Newspaper archive | Snow behind the skylight glass, cloud shadows over the shelves and floor, flickering lamplight |
| R12 · Inn parlour | Flames curl above the logs, steam rises from the kettle and firelight wavers on the copper, tumbler and boards |
| R13 · Inn guest room | A draught lifts the curtain hem and swings the brass pull. The lighthouse catches the water beyond the glass |
| R14 · Central Hill square | A row of hospital windows darkens in turn. The wind lifts powder off the paving and gaslight flickers on the cobbles |
| R15 · Municipal archive desk | Draught lifts a strip of tickets; the grille casts a shifting shadow across the oak counter. Snow stays behind glass |
| R16 · Survey map room | A hanging green lamp swings above the desk and its reflection moves across the boards. A pencil rolls to the raised edge and settles |
| R17 · Old deeds vault | Motes cross a narrow shaft of light, lamps waver in the flagstones and a glint runs down the brass pulls |

## Maps and deeds · Batch 06

[Download the three-room gallery](../../review/Harbour-R15-R17.html) or [watch the 36-second video](../../review/Harbour-R15-R17.mp4). Use the room picker or **;** (archive), **,** (map room) and **.** (vault). **P** switches motion on or off and **E** shows the scale sprite. Reduced motion starts on the unanimated master. These are background previews rather than new playable rooms. The permit board, stamp, both plans, filing labels and sealed deeds are stable. See [staging and map registration](PRODUCTION.md) for clue locations and state layers.


## Inn and Central Hill · Batch 05

[Download the offline gallery](../../review/Harbour-R12-R14.html) or [watch the video](../../review/Harbour-R12-R14.mp4). Use the room picker or **=** (parlour), **[** (guest room) and **]** (square). **P** toggles animation, **E** toggles the character for scale. Reduced motion starts with the original still. The drawing and the outline of the old church remain fixed. See [production notes](PRODUCTION.md) for staging and story-state work. These are room previews, not playable locations.

## Town clock and newspaper house · Batch 04

[Download the offline gallery](../../review/Harbour-R09-R11.html) or [watch all three loops](../../review/Harbour-R09-R11.mp4). Use **9**, **0**, **−** for R09, R10 and R11, or use the room picker on a phone. **P** switches between still and animated art. **E** toggles the scale reference. These rooms are not yet wired into the adventure. The [production notes](PRODUCTION.md) record prop positions and still regions for the clock, pass, archive material and table.

## Hospital · Batch 03

[Download the standalone hospital preview](../../review/Harbour-R06-R08.html) or [watch the 36-second video](../../review/Harbour-R06-R08.mp4). Use **6**, **7**, **8** to change rooms. On narrow screens use the previous/next buttons or room list. For the [register close-ups and earlier reviews](../../review/), use the separate files in that folder. These are background studies, not additional rooms in the movement playtest.

The reception plan, ruled portion of the work order, switchboard indicators, register and sketch area are fixed. The production checklist in [PRODUCTION.md](PRODUCTION.md) gives their coordinates and the states still needed for the adventure.

## The impossible circuit · R03 and R04

Select **3** or **4**, then **Close-up** → **Disconnect line** (T). The plug drops away. After a short silence the register starts anyway. Blank tape leaves the left edge of the roll, runs under the brass guide and receives the marks only at the striker. The tape spells IT in Morse, the last word of the current P01 message. The result stays on the counter until **Reset** or **Replay**. The two rooms keep separate states during this visit. No timing input is required. **Skip to result** finishes the cue; in paused or reduced-motion mode, **Show result** displays the equivalent still and caption.

This is a prop preview, not a playable P01 solution. The game should trigger the effect from its puzzle state, not from an ambient timer. Both test sockets and both meter readings stay untouched.

## Preview locally

From a downloaded and extracted copy of this repo, run:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/assets/backgrounds/ in a browser. Use the room buttons or selector, or press **1–9**, **0** (R10), **−** (R11), **=** (R12), **[** (R13), **]** (R14), **;** (R15), **,** (R16) or **.** (R17). **P** or the Pause/Play button freezes and resumes the register sequence and switches the ambient effects off and on. Reduced motion starts the preview in still mode. A local web server is needed for canvas pixel access; opening the repo HTML directly from disk may fail.

## Game use

The stills in [art](art/) are 1672 × 941 PNGs. The [animation script](winter.js) redraws a background canvas at 12 fps on a 12-second cycle. No video files or external services are needed. Keep game characters, changing puzzle objects and interface elements on separate layers above the canvas.

Load the script from a page in the backgrounds folder, then call:

```js
const room = await Kingsport.load(canvas, 1); // 1 through 17
room.draw(0); // pass elapsed seconds from your own game loop
room.still(); // restore the original PNG
```

For a page in another folder, pass the PNG URL as a third argument. These effects use native image coordinates: scale the output canvas rather than resizing the source files. This is a JavaScript renderer, not an AGS room import.

For R03/R04 pass a second argument to `draw`: the one-shot frame, independent of the 144-frame ambient cycle. Advance from 0 to `Kingsport.registerFrames` at 12 fps, then hold the last value until reset. `room.still(frame)` shows the same action without weather or tape sway. The still PNGs include the corrected loaded reel, guide and blank leader. The lead and the moving parts are drawn at runtime.

## Trace the cable · Batch 02

- **R04 — Exchange test bench:** observe the idle register, warm dust in the task light and the winter street behind the four panes. The test sockets remain disconnected and the gauges do not give away a result.
- **R05 — Cable cabinet lane:** watch a drip strike the cobbles beside the lamppost. Three layers of snow, two chimney plumes and separate gas lights give the lane depth. The paper tag stays readable.

See [the 50-room animation plan](PRODUCTION.md) for the sequence, room briefs and review criteria. Use **Show Edwin** (E) to compare the existing prototype character against the art. Tap a destination or press the arrow keys for a horizontal scale check. These are provisional staging positions, not collision geometry or a walkable-area implementation. Reduced motion and Pause keep him stationary between selections.

The PNGs are static masters. Motion is rendered by the script, not embedded in those files. Previewing the GitHub file page shows a still. To watch the rooms, serve the repository locally as above. The optional Edwin overlay uses the existing sprite sheet in the prototype folder.

## Before handing off to the game

- R04: The left door returns to R03. The loose strip, test card, tagged sockets, cable plan and pin need state-specific art/close-ups. Keep the inactive state distinct from the phantom printing event. Plan position for the card centre (607,500), sockets (1087,442) and (1200,442), wall chart (615,224).
- R05: The red door and steps lead out. The broken line and inventory tag at (601,548) should have one generously sized target with two named observations. The tag requires a legible close-up and the actual historic routing key, not generated lettering.
- In both cases, the player can investigate in still mode. Do not give the printer an idle message or animate the cable as live. Verify all coordinates when props and collision layers are imported.

Run `node verify.cjs` in this directory with Node and the development-only `pngjs` package available for all-frame motion and loop checks. The preview itself needs no package installation.

For the optional gallery and downloadable maps and deeds checks, install Playwright and its Chromium build, then run `node preview.test.cjs` from this folder. Set `CHROMIUM_PATH` if using a local Chromium binary. The test serves only the preview assets on loopback and opens the downloaded R15–17 file offline.
