# Engine roadmap

## First vertical slice

1. Pin an AGS 3.6.1-compatible compiler and a ScummVM build whose AGS engine supports the resulting version. Test the compiled game data in desktop ScummVM, not merely the standalone AGS runtime.
2. Create two authentic AGS rooms with walkable areas, eight-way Edwin animations and layer masks. Bind P01's actions to actual AGS script state and named interactable objects. Use the current prototype artwork as placeholders pending approved location art.
3. Implement LOOK / USE / TALK / inventory and a small journal. A two-switch player must complete P01 without a cursor or timer; regular point-and-click remains available.
4. Test the same compiled game on a compatible web ScummVM build. Reuse BASS scanner concepts, speech, preferences and Hub save/profile bridge where appropriate. Do not reuse Sky-specific hotspot geometry, inventory codes, save state or assumptions.
5. Expose authoritative AGS room, hotspot, inventory, dialogue and transition state through a semantic accessibility adapter; keep actions in the game's script, not duplicated in HTML.
6. Verify independent one-/two-switch paths, no softlock, re-entry and save/restore, spoken status, large text, reduced motion. Label keyboard-emulated tests honestly; physical switch and audible speech tests are separate.

## Art pipeline

The prototype has 108 × 120 transparent sprite cells, 8 direction rows and 9 poses per direction (1 idle plus 8 walk frames) with a fixed foot anchor of (54,104). The 48-colour palette is shared across all frames. Blender source and Python build scripts are in prototype/. The 320 × 200 office composition is a provisional visual proof. Room art from the wider production process should be imported with separate layer, walk area, occlusion, hotspot and ambient animation definitions; preserve source images rather than flattening gameplay information into the background. Ambient decorative animation must be optional and never required for clue recognition.

## Release gates

- Successful actual AGS compilation and desktop ScummVM launch.
- Web ScummVM launch plus a complete opening puzzle in both switch modes.
- Full dependency and puzzle-state regression before content expansion.
- Rights/credits review of all imported artwork, tools and literary editions.
- Explicit separate approval before publication or Hub registration.

The HTML movement demo is not an AGS game and shall not be represented as one.
