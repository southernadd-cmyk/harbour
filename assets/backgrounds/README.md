# Harbour · The Drowned Hour

Three animated Kingsport backgrounds. The original PNGs are in [art](art/). The script and preview are alongside this file. This is an art preview, not the playable adventure.

| Room | Ambient motion |
| --- | --- |
| R01 · Arrival Pier | Harbour reflections, small waves breaking against the pilings, snowfall and lamplight |
| R02 · Harbour Office | Stove flames and reflected firelight, snow outside, water beyond the glass |
| R03 · Cable Office Counter | Drifting snow, streetlamp, pendant and counter glow |

## Preview locally

From a downloaded and extracted copy of this repo, run:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/assets/backgrounds/ in a browser. Use the three room buttons or **1**, **2**, **3**. **P** or the Pause/Play button switches between the original still and the animated version. Reduced motion starts the preview in still mode. A local web server is needed for canvas pixel access; opening the repo HTML directly from disk may fail.

## Game use

The originals in [art](art/) are unchanged 1672 × 941 PNGs. The [animation script](winter.js) redraws a background canvas at 12 fps on a 12-second cycle. No video files or external services are needed. Keep game characters, changing puzzle objects and interface elements on separate layers above the canvas.

Load the script from a page in the backgrounds folder, then call:

```js
const room = await Kingsport.load(canvas, 1); // 1, 2 or 3
room.draw(0); // pass elapsed seconds from your own game loop
room.still(); // restore the original PNG
```

For a page in another folder, pass the PNG URL as a third argument. These effects use native image coordinates: scale the output canvas rather than resizing the source files. This is a JavaScript renderer, not an AGS room import.
