# Harbour · The Drowned Hour

Five animated Kingsport backgrounds. The original PNGs are in [art](art/). The script and preview are alongside this file. This is an art preview, not the playable adventure.

| Room | Ambient motion |
| --- | --- |
| R01 · Arrival Pier | Harbour reflections, small waves breaking against the pilings, snowfall and lamplight |
| R02 · Harbour Office | Stove flames and reflected firelight, snow outside, water beyond the glass |
| R03 · Cable Office Counter | Drifting snow, streetlamp, pendant and counter glow |
| R04 · Exchange Test Bench | Flexing printer tape, dust in lamplight, winter street through glass |
| R05 · Cable Cabinet Lane | Chimney smoke, meltwater ripples, snow and reflected gaslight |

## Preview locally

From a downloaded and extracted copy of this repo, run:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/assets/backgrounds/ in a browser. Use the room buttons or selector, or press **1–5**. **P** or the Pause/Play button switches between the original still and the animated version. Reduced motion starts the preview in still mode. A local web server is needed for canvas pixel access; opening the repo HTML directly from disk may fail.

## Game use

The originals in [art](art/) are unchanged 1672 × 941 PNGs. The [animation script](winter.js) redraws a background canvas at 12 fps on a 12-second cycle. No video files or external services are needed. Keep game characters, changing puzzle objects and interface elements on separate layers above the canvas.

Load the script from a page in the backgrounds folder, then call:

```js
const room = await Kingsport.load(canvas, 1); // 1 through 5
room.draw(0); // pass elapsed seconds from your own game loop
room.still(); // restore the original PNG
```

For a page in another folder, pass the PNG URL as a third argument. These effects use native image coordinates: scale the output canvas rather than resizing the source files. This is a JavaScript renderer, not an AGS room import.

## New rooms · Batch 02

- **R04 — Exchange test bench:** observe the free end of the printer tape, warm dust in the task light and the winter street behind the four panes. The test sockets remain disconnected and the gauges do not give away a result.
- **R05 — Cable cabinet lane:** watch a drip strike the cobbles beside the lamppost. Three layers of snow, two chimney plumes and separate gas lights give the lane depth. The paper tag stays readable.

See [the 50-room animation plan](PRODUCTION.md) for the sequence, room briefs and review criteria. Use **Show Edwin** (E) to compare the existing prototype character against the art. Tap a destination or press the arrow keys for a horizontal scale check. These are provisional staging positions, not collision geometry or a walkable-area implementation. Reduced motion and Pause keep him stationary between selections.

The PNGs are static masters. Motion is rendered by the script, not embedded in those files. Previewing the GitHub file page shows a still. To watch the rooms, serve the repository locally as above. The optional Edwin overlay uses the existing sprite sheet in the prototype folder.

## Before handing off to the game

- R04: The left door returns to R03. The loose strip, test card, tagged sockets, cable plan and pin need state-specific art/close-ups. Keep the inactive state distinct from the phantom printing event. Plan position for the card centre (607,500), sockets (1087,442) and (1200,442), wall chart (615,224).
- R05: The red door and steps lead out. The broken line and inventory tag at (601,548) should have one generously sized target with two named observations. The tag requires a legible close-up and the actual historic routing key, not generated lettering.
- In both cases, the player can investigate in still mode. Do not give the printer an idle message or animate the cable as live. Verify all coordinates when props and collision layers are imported.

Run `node verify.cjs` in this directory with Node and the development-only `pngjs` package available for all-frame motion and loop checks. The preview itself needs no package installation.
