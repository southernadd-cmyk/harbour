# Edwin and Mabel

Edwin's coat, hat, belt and satchel follow the title painting. His body is "stylized male character" and Mabel's is "woman character", both from [Rigged NPC Characters](https://akuyzer.itch.io/rigged-npc-pack-vol1) by akuyzer. The licence allows renders in games and forbids passing on the models, so only the finished pictures are kept here. The maker made the models with AI (Tripo3D).

The colours, hat, belt, satchel, pose and walk are ours. three.js draws each figure three times: lit, by depth, and with each material marked. Python then turns that into pixel art. Every material has its own short run of shades in the colours of the room paintings, and a dark line goes wherever one part passes in front of another.

- **Edwin**: `node render_coat.cjs coat.json edwin.png`, then `make_atlas.py <sheet> edwin.png`. Eight directions, one standing frame and twelve walking frames each, 208 by 360 pixels. On a small computer, draw two directions at a time and give `make_atlas.py` all the parts. In the game, each room's light tints him slightly.
- **Mabel**: `node render_mabel.cjs mabel.json mabel-render.png`, then `make_mabel.py mabel-render.png mabel.png`. 100 by 94 pixels, drawn at twice that size behind her counter.
- **The sleepwalkers**: `poses.cjs` writes each patient's action as keyframes, `render_sleepers.cjs` draws them and `make_sleepers.py` inks them. The widow is "elderly woman", the student "stylized male character" and the fisherman "survivalist character", all from the same pack. Cropped to 240 by 390 and joined, they are `playtest/art/sleepers.png`, one row each.
