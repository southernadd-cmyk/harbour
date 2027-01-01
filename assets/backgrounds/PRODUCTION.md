# The Drowned Hour · animated location plan

**R01–17 in animation preview · 33 remaining · next: R18, R19, R20, R21.** A still, concept, animated character, or generic layer of weather is not an animated room. This is a production order, not a promise of calendar dates or a change to the story gates.

## The standard

Use [Arrival Pier](art/R01-Arrival-Pier.png) for silhouettes and winter depth, [Harbour Office](art/R02-Harbour-Office.png) for warm light interacting with surfaces and [Cable Office Counter](art/R03-Cable-Office-Counter.png) for how the physical clues read. Keep the original 1672 × 941 art, architectural scale, hard pixel clusters and warm/cool contrast. Never regenerate approved art just to make it move. Review new rooms beside the originals, not only beside the last generated one.

Each room gets **a signature movement, a secondary response on a different rhythm and an original still**. When a lamp changes, the light on the floor should change with it. When water hits a post, the spray and ripples must start at the post. Keep the camera locked, give the player quiet areas and keep motion local. A library does not need to be as busy as the quay. No whole-frame wobble, obvious repeated filter or automatic hints. Use the supernatural differences sparingly: a recognisable broken physical rule is more unsettling than an unrelated effect in every corner.

## How to work in batches

1. Read the location register and all the puzzle steps for the batch, including revisits. Note exits, walking lane, evidence, speaker positions and changes after each interaction. Check the placement of the previous room's door from both sides. Establish a small reference sheet for each new architectural family.
2. Produce one original room at a time, two or three per review in most cases. Keep the lower playing area clear. Review a still with Edwin at the doorway and near the principal action **before** writing location-specific animation code. Check the larger sprite at phone scale too. Recompose now rather than scaling Edwin to fit bad scenery.
3. Store the unchanged PNG and implement local, deterministic effects: 144 frames at 12 fps for a 12-second loop. Give each effect its own depth mask, phase and boundary treatment. Anything that changes because of a puzzle is a separate state, not a timed part of the loop. Match sightlines, weather and materials across adjacent rooms.
4. Inspect a full loop, including the join. Verify pause, static clue visibility, reduced motion, keyboard and touch controls, switch-readable names and unchanged hotspots. Compare one room in isolation and beside its neighbours. If any room fails, rework that room rather than lowering the standard for the group.
5. Commit the art, motion code, preview and room notes to the same branch. Verify the files on GitHub. Send the short playable preview for review; record changes here before the next group. Keep the complete gallery lazy-loaded; use small standalone files for batch reviews rather than embedding 50 backgrounds in every download.

**Two distinct milestones:** “Animated preview” requires the actual motion and browser checks above, not just the plan. “Game-ready” additionally needs separate mutable props and state overlays, walkable polygons and occlusion masks, labelled scanner targets, captioned cues and the actual AGS/ScummVM room test. No current preview is presented as engine-ready. Check R03 + R04 as the first playable pair before committing to final resolution, sprite scale or an animation export format. Test the switch route, saving and revisiting on that pair; do not accidentally make a timing puzzle.

## Register revision · R03 and R04

Corrected the supply path in both masters. The disconnected-line demonstration is a separate, captioned one-shot cue. A short blank leader is stationary until triggered; the printed strip remains visible afterwards. The gallery demonstrates each register independently. Final puzzle text, inventory checks, wiring and saved progress belong to the game.

## Milestone reviews

- **After batch 03:** walk the cable-office-to-hospital route with Edwin. Can we recognise the same equipment, weather and geography? Keep the switchboard's visible signal clues separate from decorative movement.
- **After batch 05:** review the 14 opening rooms at thumbnail size, native size and with the larger Edwin. Lock the modern skyline, footprint and winter lighting. Revisit the harbour shots as the colour and movement benchmark.
- **After batch 10:** check ordinary versus impossible light and the paired map views. Approve the stable landmarks before drawing the Echo. 
- **After batch 15:** compare the same places in both eras. Test route comprehension with all animation disabled. The underground river must feel like a different body of water from the harbour.
- **After batch 20:** run every location and revisited state in sequence. Test all three endings, including the optional route. There are 50 locations, not 50 files: the endings alone require three animated versions of R50.

## Hospital review · R06–08

[Open the three-room study](../../review/Harbour-R06-R08.html) after downloading, or [watch all three loops](../../review/Harbour-R06-R08.mp4). The green glazed tile, dark wood, frosted door and blue harbour view tie this wing together. The arched counter, open register and linen doorway give the rooms different silhouettes.

- R06 → R07: the green door is on the right of reception and the left of the exchange. P03/P06: keep the plan (1008,350), bell (819,528) and form (664,531) clear. The blank form is a prop, not the readable work order; overlay its actual text in the investigation state. Condensation shows in the arched transom above the counter. The glazed door and window lead to the same snowy harbour.
- R07 → R08: use the cool passage on the right; the green return door is ajar on the left of the corridor. A single spare cord sways by its brass plug, not the patched leads. The bell ledger (925,578), dated slips (1262,586) and jack bank remain idle. Do not give P01, P03, P14 or P21 a timed pulse. Keep the ordinary line, pulse transcript and responses as explicit game states.
- R08: leave the writing surface (984,550) blank until the conversation and consent step. The ward is visible behind a curtain with fixed rings and a moving hem. The window looks out towards the same harbour beacon as R06. Keep its three-pane spacing for R41.

Reviewed with Edwin at the doors and desks, including a phone-sized check. The actor is a scale reference and can pass over a desk in the gallery. Placement, accessible inspection, character staging, inventory conditions and room transfers are not implemented by this preview. Verified exact 144-frame loops and static clue regions in all eight rooms; play, pause, still mode, keyboard, mobile selector, Edwin and file-based playback checked in Chromium. This is not a full game or a physical switch test.

## Clock and newspaper house review · R09–11

[Download the room study](../../review/Harbour-R09-R11.html) or [watch the three full cycles](../../review/Harbour-R09-R11.mp4). Each master is 1672 × 941. A single 12-second cycle at 12 fps covers every movement; no clue is tied to the phase of the loop. Negative frames give the original still.

- **R09 · P02.** The door at (155,505) opens onto the stair. The camera faces the inward side of the translucent dial at (553,369). Snow and reflected water move in the glass. The hands stay at a single reading, as does the correction ledger (1385,533). Use a named inspection view for the actual timing evidence. The pendulum pivots at (1145,163), the two wheels advance in opposite directions at a 2:1 ratio, and the vane casts a moving shadow across the floor. The generated lettering and page rulings are scenery, never the source of a timestamp.
- **R10 · P04.** The snowy street is to the left. Stage the archivist behind the counter, clear of the press hatch. A sheet held by its top pins catches the draught; the press turns around the fixed axle at (1232,382). The blue reading pass (852,573) is static. Its authorisation, pickup and removal belong to the game. The right-hand teal door (1550,480) opens to R11.
- **R11 · P04/P07.** Return through the matching door on the left (125,485). A passing cloud changes the skylight, shelves and floor at different strengths. Snow stays behind the skylight panes. Keep the air above the table clear. Reserve the open church print (579,582), photos (758,598) and (859,599), plan (999,590) and drawers (1524,439) for labelled close-ups. The report text, dates, matching of the three features and archive permissions are separate states, not ambient effects.

Edwin's scale is provisional per location. The gallery lets him pass over scenery for measurement; it does not supply collision geometry, desk depth masks, staff sprites, room changes or puzzle logic. Recheck against the current in-game character before integration.

## Inn and hill review · R12–14

[Download the three-room gallery](../../review/Harbour-R12-R14.html) or [watch the silent video](../../review/Harbour-R12-R14.mp4). Each loop runs 12 seconds at 12 fps. Coordinates below use the 1672 × 941 still, origin at top left. No action needs to be timed.

- **R12 · P04.** Door (152,480) to town; stairs at (1540,670) to R13. The chair (490,586) faces the fire. Reserve a seated layer behind the armrest for the fisherman; keep the rim of the glass and his head clear. No witness or dialogue state is painted into the room. The flames change shape, the kettle steams from (1187,618) and warm highlights move across the boards. Snow is masked to the sash glass; the tied drapes and the chair remain in front.
- **R13 · P04.** Door at (1440,482) leads back to the stairs. The curtain is anchored at (545,410); the blind pull pivots below the nail at (897,119). Preserve the tracing (1075,515), clock (444,515) and inkpot (1205,486). The visible drawing is a placeholder for the approved close-up. The guest's consent, collection and comparison remain game states.
- **R14 · P03, P05–07.** Keep the ward and cupola above the approach from R05. Hospital doors (833,496), arch keystone (467,456), covered well (1366,657), exposed conduit (1542,573). R16 map registration: rear corners (475,766) and (1110,766), front corners (370,846) and (1215,846). Check that registration against the historical plan before R28. The well, barred gate and stone outline stay still. The light sequence resets once per loop and cannot resolve a puzzle.

**14-room review.** Inspected the three new rooms with the prototype sprite at the point of interest and a second approach, including a compact viewport. Use R05 for the exterior approach; retain R14's well, arch and side-street views in later survey art. Before production, still check the complete sequence on-device with final walk masks, seated figure, close-ups, switch targets and readable captions.

## Maps and deeds review · R15–17

[Download the three-room gallery](../../review/Harbour-R15-R17.html) or [watch the 36-second video](../../review/Harbour-R15-R17.mp4). All coordinates use the top left of the original 1672 × 941 frame. Each 12-second cycle runs at 12 fps. Rooms are for art review only. Press P for the unaltered master. Do not infer a puzzle solution, a permit, or an item transfer from the moving layers.

- **R15 · P05–06.** Street door (147,482), category board (377,341), ticket machine (390,479), clerk opening (799,422), routing book (778,505), rubber stamp (916,487), survey passage (1520,456). Seat the clerk behind the ledge with the opening as a visibility mask. The roll is pinned at the dispenser. Use a fixed target around the brass unit, never the curled end. The grille shadow lands below the writing surface. Supply the category wording, route numbering key, request form and endorsement as separate, captioned states; the painted icons alone are not the permit list.
- **R16 · P07–08, P15.** Return door (1517,480). The survey instrument stands in front of the left window. The pendant pivots at (1324,14) clear of the wall chart. The pencil rolls on the green strip only, clear of the tracing. Preserve the lamp mount and rolled plan as stable layers. Keep the desk drawing and its four brass corner studs out of the ambient cycle.
- **R17 · P08, P11.** Iron exit wheel (304,461), hand seal (598,517), tied estate packet (758,525), rolled plans (922,541), cabinet (1291,458). Cover the clerk-facing side with a packet-specific layer after collection; prepare a separate open door view. The maker's mark, notch, initials and document identity belong in the evidence close-ups. Warm glints pass over brass only and are not a drawer sequence. Muted specks stay inside the shaft above the table; falling snow is restricted to the slit window.

### Survey registration

Keep R14's west arch, central foundation and eastern well in that order. The R16 chart is a schematic, not a survey-accurate solution: use these anchors to register authored overlays. Its architectural linework is staging art. The finished close-up needs separate period and present-day maps, unaligned tracing, held alignment, cable terminus, and two independently selected markers for P15. Do not provide the completed match in the initial puzzle state.

| Landmark | R14 square | R16 wall | R16 table |
|---|---|---|---|
| Arch | 467,456 | 746,289 | 716,550 |
| Rear left and right | 475,766 / 1110,766 | 788,256 / 874,256 | 779,526 / 907,526 |
| Front left and right | 370,846 / 1215,846 | 788,309 / 874,309 | 771,573 / 919,573 |
| Well | 1366,657 | 921,301 | 985,558 |

Preserve these landmarks on the R28 reverse view and R40 model. Recheck the sight lines in the engine. The plan and current tracing have different perspective, so never reuse wall pixels as table coordinates. Phone and larger sprite checks used two positions per scene. The controls move the scale sprite for comparison, not as collision-tested navigation.

## Batch board

| Batch | Focus | Room IDs | Art and motion |
|---|---|---|---|
| 1 | Harbour reference | R01, R02, R03 | Animated preview |
| 2 | Trace the cable | R04, R05 | Animated preview |
| 3 | Hospital induction | R06, R07, R08 | Animated preview |
| 4 | Town time and the press | R09, R10, R11 | Animated preview |
| 5 | Witnesses and the hill | R12, R13, R14 | Animated preview |
| 6 | Maps and deeds | R15, R16, R17 | Animated preview |
| 7 | Below the hospital | R18, R19, R20, R21 | Next |
| 8 | Burial records | R22, R23 | Planned |
| 9 | Wren family | R24, R25 | Planned |
| 10 | University | R26, R27 | Planned |
| 11 | Echo sightlines | R28, R29, R32 | Planned |
| 12 | Echo household | R30, R31 | Planned |
| 13 | The old church | R33, R34, R35 | Planned |
| 14 | Descent to the river | R36, R37 | Planned |
| 15 | The older survey | R38, R39, R40 | Planned |
| 16 | Evacuation: finding a route | R41, R42, R43 | Planned |
| 17 | Evacuation: reaching shelter | R44, R45 | Planned |
| 18 | The fixed anchor | R46, R47 | Planned |
| 19 | Return and closure | R48, R49 | Planned |
| 20 | The three outcomes | R50 | Planned |

## Shot list · internal spoilers

Room names and chain references follow [the design](../../design/PLAYABLE-DESIGN.md) and [dependencies](../../design/dependencies.json). Motion for R01–05 describes the preview. Everything after R05 is a brief, not a delivered effect. The right column is an engine handoff requirement, not completed scripting.

| Batch | Location | Chains | Movement to animate | Hold still / review |
|---|---|---|---|---|
| 01 | R01 · Arrival pier | Intro | Surf breaks against the pilings; lamp trails split on the water; near and far snow. | Keep the hospital silhouette and empty tower site readable. Bell caption is separate. |
| 01 | R02 · Harbour office | P02 | Stove tongues rise between bars; firelight travels over the boards; snow and water outside. | Keep the ship log clear with Ellis standing beside it. Supply the entries in a close-up. |
| 01 | R03 · Cable office counter | P01, P02 | Streetlamp and pendant vary independently; snow passes behind the sash bars. | Keep Mabel's position free. The seal, receipt and tape need changeable layers. |
| 02 | R04 · Exchange test bench | P01, P05 | Only the printed tail flexes in the draught; motes cross lamplight; snow passes the four panes. | The two sockets and test card must remain still. Disconnect, test and print are action states. |
| 02 | R05 · Cable cabinet lane | P01, P05 | Chimney smoke, layered snow, two lamps, falling meltwater and rings on the cobbles. | Hold the broken lead, its tag and the step exit clear even at maximum snowfall. |
| 03 | R06 · Hospital reception | P03, P06 | A draught gently lifts the blotter corner; radiator steam crosses the frosted transom. | Leave the work order legible and a clear standing position for the receptionist. |
| 03 | R07 · Hospital switchboard | P01, P03, P14, P21 | A spare cord sways above the plinth; a distant room lamp glows through the transom. | No idle call sequence. Register, ledger and pulse indicators are separately triggered states, with static transcripts. |
| 03 | R08 · Ward corridor | P03, P04 | A linen curtain breathes at the doorway; a passing cloud travels down the glazed tiles. | Keep the route and the place for the permitted sketch clear. Reuse this window rhythm in R41. |
| 04 | R09 · Town clock chamber | P02 | Escapement rocks; gear teeth advance in step; a shadow crosses the open floor. | The independent time and ledger stay fixed during inspection. No waiting for a particular second. |
| 04 | R10 · Newspaper counter | P04 | The press flywheel turns behind the hatch; a loose edge trembles in the air it moves. | Hold the reading-room pass and counter clear. Use the same doorway in R11. |
| 04 | R11 · Newspaper archive | P04, P07 | Snow passes behind the skylight; cloud shadows move over shelving and parquet. | No loose page crosses the report, photographs or filing index. |
| 05 | R12 · Inn parlour | P04 | Hearth coals brighten; kettle steam curls above the spout; firelight catches glass. | Keep the fisherman's profile and chair legible. No idle character baked in. |
| 05 | R13 · Inn guest room | P04 | A gauze curtain tugs at its tie; the blind cord taps the wall and settles. | Never cover the tracing. Consent and the drawing itself are game states. |
| 05 | R14 · Central Hill square | P03, P05, P06, P07 | Wind drives powder along paving seams; hospital windows go dark one by one in a far wing. | Lock the R05 hospital silhouette. Record the footprint, wall and well against R16 before approving R28. |
| 06 | R15 · Municipal archive desk | P05, P06 | A queue-number ribbon curls at the desk edge; a grille shadow drifts across the oak. | Keep permit categories and stamp area out of motion. No moving target for a switch user. |
| 06 | R16 · Survey map room | P07, P08, P15 | A suspended lamp shifts over the wall; a pencil rolls against a raised lip and stops. | Historic and modern overlays, survey anchor and pin positions do not drift. Cross-check R14 and R40. |
| 06 | R17 · Old deeds vault | P08, P11 | Dust catches light from the high window; tiny brass reflections move down lock plates. | The estate packet, door and drawer tabs stay distinct at play scale. |
| 07 | R18 · Construction store | P09 | Snow sifts through a roof crack; suspended pulley rotates a few degrees in the wind. | Separate the marked handle and its absent state from fixed stock. |
| 07 | R19 · Cellar stair | P09 | Draught moves a hanging work cloth; a pool of light travels over the stair risers. | Warning plate, hatch and handle socket must be visible with the hatch closed or open. |
| 07 | R20 · Boiler corridor | P09, P10 | Pressure valve breathes steam in short puffs; furnace spill runs along pipes. | Protect the lantern and white test cards. Draw a physically correct shadow on the ordinary test only. |
| 07 | R21 · Bricked doorway | P10, P14, P15 | Lime dust falls; a shaft of cold light leaks through a gap without displacing shadows. | Separate ordinary, cold, pulse-test and opened views. Never let the ambient cycle announce the answer. |
| 08 | R22 · Cemetery entrance | P08, P11 | A bare branch bows; powder falls from the stone cap onto the wall. | Fix dates, wall angle and gateposts against the map; preserve a clean threshold to R23. |
| 08 | R23 · Grave office | P11 | Ink settles in a wash jar; a desk lamp throws filing-rack shadows over the back wall. | Keep burial inventory and impression clean. No excavation or incidental body imagery. |
| 09 | R24 · Wren house foyer | P11, P12, P22 | An amber fanlight refracts on the banister; a heavy portière moves slightly at the hem. | Establish the seal profile for R30 and leave clear space to compare it. |
| 09 | R25 · Wren study | P12, P22 | A coal settles in the grate; moving orange highlights pick out picture glass. | Hold letter, key and handwriting still, reserving a quiet area for the later conversation. |
| 10 | R26 · Miskatonic reading room | P13 | A high radiator sends up heat shimmer against a tall window; lamps glow in deep stacks. | Keep consultation position and book comparisons at equal visual weight, not flashing highlights. |
| 10 | R27 · University catalogue room | P13, P14 | A card eases against its stop in a distant drawer; dusty mullion shadows shift. | Don't animate the actual index or pulse note. Match the R26 timber and fittings. |
| 11 | R28 · Echo hillside | P16 | Mist climbs uphill against the wind; a church roof emerges and recedes behind it. | Keep the spire, well and stable map sightline permanently identifiable. Compare to R14. |
| 11 | R29 · Echo Green Lane | P16 | A hanging lantern swings through the arch; its distant counterpart swings the wrong way. | The sign and arch symbol stay fixed. Both sides must work in still mode, with named routes. |
| 12 | R30 · Echo house threshold | P17 | A chain moves in a still porch; candlelight retreats into the hall behind it. | Repeat the R24 seal and door proportions. Leave the attendant as a separate sprite. |
| 12 | R31 · Echo house library | P17, P19, P22 | A bookcase casts a moving shadow towards a candle; the candle wick barely moves. | Never disturb the guest book, ledger leaf or family entry. Echo R25 without simply recolouring it. |
| 11 | R32 · Echo Market Square | P16 | Flags at opposite ends of the square take incompatible winds; mist parts under the arch. | Preserve the two landmark views. Review R28, R29 and R32 as a navigable set. |
| 13 | R33 · Old churchyard | P17, P18 | Thin snow rises from a stone coping; lantern shadows drift across iron railings. | Keep the numbered pillars, grave register and path clear for the alignment comparison. |
| 13 | R34 · Church nave | P18 | High coloured window light breaks over the nave; candle flames lean towards the floor. | Freeze pillar geometry and leave the old church section available as an overlay. |
| 13 | R35 · Crypt | P18, P19 | Water trembles beneath a still arch; its reflection fails to follow one distant drip. | False reflection needs a static mismatch as well. Neither stair is an animation-only clue. |
| 14 | R36 · Rock stair | P19, P20 | Torch smoke hugs the ceiling; mineral drips vanish into a narrow crack. | Preserve the exact seam between laid masonry and older carved rock. |
| 14 | R37 · Underground river landing | P20, P21 | Slow subterranean swells lift a moored skiff; a slack rope dips; blue caustics move on rock. | Keep the return terminal and survey marks dry, steady and reachable. Record their footprints for R40. |
| 15 | R38 · Cold flame vault | P20, P23, P28 | A pale flame folds inwards; light changes on the ice but casts no ordinary shadow. | Keep the observation card and cold-light marks visible in still mode. Match R21 and R46. |
| 15 | R39 · Ritual alcove | P21, P23 | A suspended metal ring turns without a breeze; dust flows around an immobile stone lip. | The response and missing countermark belong to the tested state, not the decorative loop. |
| 15 | R40 · Old survey chamber | P20, P23, P25 | Mineral dust outlines an old sightline; water beads gather below the survey table. | Protect model, reference and overlay. Use the same mark in R46–R47, including its orientation. |
| 16 | R41 · Ward annex | P24 | A privacy curtain bows with each draught; outside light slides across the tiles. | Leave the route board and people clear. Evacuation is a single triggered state, never a timer. |
| 16 | R42 · Service passage | P24 | A warm pipe ticks and sheds condensation into a tray; steam escapes above it. | Keep the safe passage readable before and after placing the sign. Reuse R08's material scale. |
| 16 | R43 · Flooded stair | P24 | Water laps at the same tread; a loose piece of timber knocks back against the rail. | The route is visibly blocked even when paused. No receding water that suggests a timed opening. |
| 17 | R44 · Roof access | P24 | Wind tugs at a loose strip of roofing felt; chimney snow streams past a fixed parapet. | Keep the surveyed route and sign fixing clear. Check skyline against R01 and R14. |
| 17 | R45 · Quay shelter | P24 | Tarpaulin edges strain gently; harbour light runs up and down the shelter posts. | Provide safe arrival space for the group. Reuse R01 water direction and quay height. |
| 18 | R46 · Relay antechamber | P25, P26, P28 | A secondary relay slowly rocks; reflected light moves on the underside of its glass guard. | Return traces, test model and optional observation position remain player-controlled. |
| 18 | R47 · Anchor vestibule | P25, P27, P30 | Salt grains trickle between two stationary stones; amber and cold spill meet on the sill. | Keep both markers fixed and distinguishable by outline and text, not colour or flashes. |
| 19 | R48 · Return gallery | P26, P27, P28, P29 | An idle brass governor coasts; reflected arcs follow the polished gallery wall. | Separate all panel states, the optional revision and the last strip. No ambient pulse can mimic a message. |
| 19 | R49 · Gate chamber | P27, P29, P30 | The distant aperture breathes in pixel steps; loose dust falls sideways at the edge. | Do not move the closing mark. Hold decision controls, Wren and strip steady; branch only after confirmation. |
| 20 | R50 · Final overlook | P30 | Seal: harbour swell settles. Observe: a narrow second reflection persists. Cross: distant lights travel inland against the tide. | Export and test three independently animated vistas, each with a distinct still silhouette and subtitle space. One location ID. |
