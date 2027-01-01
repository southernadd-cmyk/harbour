# The Drowned Hour — Kingsport adventure design v0.2

**Development blueprint: 30 puzzle chains, 50 locations, 157 explicit dependency nodes.** Approximately three hours of ordinary point-and-click play is a target, not a measured runtime. This replaces the earlier fictional Devon / simple 24-hour relay blueprint. It is a design draft, not implemented software. Full spoilers.

## Story and tone

**Kingsport, Massachusetts, winter 1929.** Edwin Finch, a British telegraph engineer seconded to the cable office, is asked to investigate a fault at the hospital on Central Hill. The old Congregational church, demolished to build the hospital, is receiving and sending messages although the line is disconnected. Some slips are dated tomorrow; others bear impossible historical dates. A bell rings in a tower no longer standing. Reports of shared dreams lead him to a street where an older Kingsport lies alongside the modern town.

Wren, a benefactor whose sister disappeared in a previous investigation twenty-one years earlier, is trying to answer what he believes to be her voice. He is not an irredeemably evil cultist: his hope is being exploited. Mabel, the switchboard clerk, helps Edwin distinguish ordinary and impossible messages. Armitage provides limited scholarly context, not a complete solution. By the end the player can seal the local gate, preserve a limited observation channel after an optional test, or cross deliberately. The confrontation is with an uncertainty, not a monster to shoot.

**Humour covenant:** Edwin solves physical problems with ordinary craft and gentle understatements. He is British, not a walking joke; Mabel is quicker to adapt, Ellis is practical, Keane has long defended his maintenance patch, and Ruth is thoughtful. Banter is dry, character-specific and original. Wrong plausible actions earn relevant, sometimes witty feedback. When someone is bereaved, harmed or frightened, stop the jokes. The mystery must retain dignity and dread. Do not make mental illness, disability, race, nationality or victims the butt of a joke. No comic sound effects in the final scene.

Examples of interaction tone: Look at a chair: “Standard hospital furniture. Designed to prevent complacency.” Use an umbrella on the blocked door: “We can threaten it with rain, but I doubt it will cooperate.” Once a wrong attempt has delivered its information, later attempts get a short varied response rather than replaying a long speech. Important clues appear before incidental jokes; all dialogue and captions can be replayed. The humour below consists of sample beats, not mandatory writing on every action.

## Two chronologies

**Happened in the world (author knowledge):** The threshold beneath Kingsport predates the town. Historic visitors built rites around it; the ancient church was later demolished and the hospital built on the site (the demolition/hospital connection is in *The Festival* and *The Silver Key*). In our original 1908 incident, Wren lost his sister while investigating that location. Independent 1925 dream accounts are recorded in *The Call of Cthulhu*; the 1928 Dunwich affair informs Armitage’s caution. In our 1929 incident Wren experiments with the local opening, misidentifying a voice as his sister. The anomalous transmissions are one manifestation of a local permeability between historical states and possible futures. More than one actor may send messages. The return path widens the aperture in this invented incident. Edwin learns the local closing relation, helps evacuate the ward and decides what to do.

**Player learns (discovery order):** Act I apparent engineering fault → credible independent timestamps → vanished bell and shared dreams → location contradiction. Act II archaeological records → impossible artifact → Wren’s note → scholarly context → old street. Act III exploration of non-Euclidean-looking locale → records and architecture → proof of deceptive communication → Wren’s motive and local closing procedure. Act IV secure people → stabilise reference → identify return channel → test closure / optional observation → identify last deception → choose fate. Every required major reveal is an action result rather than a lore dump.

## Local rules (original additions, not claims of Lovecraft canon)

1. One threshold, not a magic ability available anywhere. The old and present towns can coexist at the same address; local landmarks let a player navigate apparent spatial contradictions. Authentic texts establish anomalous time, gates and geometry, but not our particular mechanics.

2. The older town is a coherent adjacent historical echo, not a license to freely rewrite history. Carry items through accessible physical passages; records and observable artifacts can contradict ordinary chronology. Manipulating the echo changes the local puzzle state, not the entire timeline. A repeated message from a possible tomorrow is a phenomenon, not a guaranteed prophecy.

3. A signal can be genuine, deceptive or unknowable; independent corroboration establishes only observed facts. A copied voice is never sufficient proof of identity.

4. A cold light without heat or normal shadows, distinct local pulse patterns and an inert demonstration model are repeatable observations. The cosmic unknown remains unexplained. Audio clues have equivalent named/visual records. All progress is milestone-driven; no wall-clock, tide or bell challenge penalises a slow player.

5. A validated original local reference, interrupted return and closing relation control this particular opening. They are fictional mechanics, not a universal rule about Yog-Sothoth or real-world ritual/electrical instructions. No actual occult invocation is required.

## Interaction grammar

Traditional mouse/touch: LOOK, TAKE, TALK, USE, USE item ON target, WALK; optional Combine in inventory and Compare in journal. Same authoritative AGS interaction for every input method. Simple local character movement, animated walkable regions, animated objects, close-ups for genuinely useful evidence, not menu-only dialogue. Scanner lists named visible things, current feasible actions, inventory and exits. A plausible but incorrect use remains selectable and produces informative feedback; never filter to only solution actions. No pixel hunting, dragging, timed presses, holding or repeated clicks. Static controls for any comparison diagram. Back always returns immediately to the previous view/focus. Use the existing BASS access conventions, not Sky-specific engine assumptions.

Inventory items are either reusable tools (lantern, tracing sheet, seal impression, reference cards) or persistent evidence. Essential objects cannot be destroyed or permanently missed. Every compare puzzle accepts A-on-B and B-on-A equally. Finite choice sets for ciphers and diagrams use supplied rules, not arithmetic for its own sake. Every story gate has explicit in-world reasons and no extra confirmation. Only consequential final choice warrants confirmation.

## Chapter and puzzle dependency chart

**The current chart is [PUZZLE-MAP.md](PUZZLE-MAP.md).** The one below is the earlier thirty-puzzle plan, kept for reference.

Each card contains five player-observed/action flags. The companion JSON makes all 150 flags explicit, plus four chapter milestones and three exclusive terminal states. For each puzzle, resolution prerequisites are listed; clues already gathered in an accessible room automatically satisfy the appropriate flag when the puzzle opens. Do not make the player repeat an earlier observation. Multiple distinguishable leads remain open in each chapter; no gate depends on the optional P28.

```mermaid

flowchart TD

  ACT1([Start])

  subgraph act1["I — A fault in the system"]

    P01["P01: The impossible circuit"]

    P02["P02: Tomorrow's arrival"]

    P03["P03: The bell with no tower"]

    P04["P04: Three strangers, one dream"]

    P05["P05: The orphaned line"]

    P06["P06: A very unhelpful permit"]

    P07["P07: The two Kingsports"]

  end

  subgraph act8["II — Two Kingsports"]

    P08["P08: The map that remembers"]

    P09["P09: The sealed works"]

    P10["P10: The light that casts nothing"]

    P11["P11: The buried surveyor's seal"]

    P12["P12: A letter in the wrong hand"]

    P13["P13: The wrong edition"]

    P14["P14: The bell's missing beat"]

    P15["P15: Open the wrong street"]

  end

  subgraph act16["III — The old church"]

    P16["P16: The street that folds"]

    P17["P17: The family account"]

    P18["P18: The false reflection"]

    P19["P19: The old ledger's two halves"]

    P20["P20: The place beneath the sea"]

    P21["P21: The voice on the line"]

    P22["P22: Wren's last hope"]

    P23["P23: The missing countermark"]

  end

  subgraph act24["IV — The drowned hour"]

    P24["P24: Clear the ward"]

    P25["P25: One place in two times"]

    P26["P26: The return that must not return"]

    P27["P27: The seal procedure"]

    P28["P28: The one-way watch (optional)"]

    P29["P29: The last message"]

    P30["P30: The drowned hour"]

  end

  ACT1 --> P01

  P01 --> P02

  P01 --> P03

  P01 --> P04

  P01 --> P05

  P02 --> P06

  P03 --> P06

  P04 --> P07

  P05 --> P07

  P06 --> P07

  P07 --> P08

  P08 --> P09

  P09 --> P10

  P07 --> P11

  P11 --> P12

  P07 --> P13

  P03 --> P14

  P10 --> P14

  P13 --> P14

  P08 --> P15

  P09 --> P15

  P10 --> P15

  P11 --> P15

  P12 --> P15

  P13 --> P15

  P14 --> P15

  P15 --> P16

  P16 --> P17

  P16 --> P18

  P17 --> P19

  P18 --> P19

  P18 --> P20

  P19 --> P20

  P15 --> P21

  P16 --> P21

  P12 --> P22

  P17 --> P22

  P21 --> P22

  P19 --> P23

  P20 --> P23

  P22 --> P23

  P23 --> P24

  P20 --> P25

  P23 --> P25

  P14 --> P26

  P21 --> P26

  P23 --> P26

  P13 --> P27

  P23 --> P27

  P25 --> P27

  P26 --> P27

  P10 --> P28

  P21 --> P28

  P23 --> P28

  P25 --> P28

  P26 --> P28

  P21 --> P29

  P22 --> P29

  P26 --> P29

  P24 --> P30

  P25 --> P30

  P26 --> P30

  P27 --> P30

  P29 --> P30

  P30 --> END_SEAL["Seal the threshold"]

  P30 --> END_CROSS["Cross deliberately"]

  P30 --> END_OBSERVE["Observe only"]

  P28 -. optional unlock .-> END_OBSERVE

```

## Act I — A fault in the system

### P01 — The impossible circuit

**Challenge:** Determine whether an impossible telegram is old marks on a strip, a stray signal from a crossed cable, or something neither explanation can account for.

**Resolution requires:** Opening work order  
**Locations:** R03, R04, optional R05

**Evidence before solution:** Mabel explains the two plausible explanations. Fault report, broken cable and maintenance card provide optional corroboration. The red monitor reads the incoming network; the ivory register is independent.

**Actual play:**

1. Speak to Mabel at the counter; she authorises the bench and explains competing hypotheses.
2. At the bench, choose one experiment. Fresh paper on a connected line rules out old marks only; disconnecting the line while leaving old paper rules out the network only. Fresh paper with an isolated line tests both explanations. Incorrect choices give informative findings without consuming items or adding travel.
3. Observe the register's animated result: the isolated register prints TEST on fresh paper while the normal monitor remains blank.
4. Speak to Mabel; she recognises that neither ordinary explanation fits and agrees to help.

**Accessibility and puzzle design rule:** Thought should take longer than execution. Optional observations are not unlock flags; do not require item-on-item comparisons, a prescribed sequence of looks, or repeated confirmations when a single meaningful action suffices.

**Progressive hint starting point:** What would eliminate both explanations in a single test?

**Result:** A traceable phantom line and Mabel's cooperation.

**Suggested dry exchange:** Edwin: An intermittent fault. At least they've got the intermittent part right.

### P02 — Tomorrow's arrival

**Challenge:** Prove the message is not a faulty date stamp or hoax.

**Resolution requires:** P01  
**Locations:** R02, R03, R09

**Evidence and tools, before solution:** Yesterday's received strip names a boat and unusual cargo; official harbour log; clock adjustment record.

**Actual play:**

1. `P02.1` Ask Mabel for the sealed previous-day receipt.

2. `P02.2` Inspect the independent harbour entry and clock correction ledger.

3. `P02.3` Compare the seal number and receipt timestamp with the cable register.

4. `P02.4` Arrange the three records in chronological order in journal: receipt yesterday, prediction today, event today.

5. `P02.5` Show the comparison to Ellis; he confirms he recorded the unusual cargo himself.

**Progressive hint starting point:** A future date proves nothing unless an independent event matches it.

**Result:** Verified one-day-ahead signal; access to harbour records.

**Suggested dry exchange:** Ellis: Wrong date? Edwin: Entirely the right date. Merely a day early.

### P03 — The bell with no tower

**Challenge:** Identify a familiar bell from a vanished building.

**Resolution requires:** P01  
**Locations:** R06, R07, R08, R14

**Evidence and tools, before solution:** Mabel records five strokes, pause, three; suspended hospital building plan; Ruth's parish recollection.

**Actual play:**

1. `P03.1` Inspect the hospital's bell register, which has no such signal.

2. `P03.2` Ask Ruth about the old bell pattern.

3. `P03.3` Obtain the hospital plan marking the demolished church footprint.

4. `P03.4` Compare the written pulse pattern against the parish bell code.

5. `P03.5` Trace the bell to a place under Central Hill, not the hospital's call system.

**Progressive hint starting point:** Look for an old bell signal that has no modern equivalent.

**Result:** Old Congregational church is implicated.

**Suggested dry exchange:** Edwin: If it were an ordinary bell, someone would have put a notice on it.

### P04 — Three strangers, one dream

**Challenge:** Determine whether independent witnesses have seen the same impossible place.

**Resolution requires:** P01  
**Locations:** R08, R10, R11, R12, R13

**Evidence and tools, before solution:** Patient sketch, fisherman description, inn guest's tracing; 1925 archive clipping about widespread reports.

**Actual play:**

1. `P04.1` Talk to Dr Hale about the patient's drawing; obtain consent and copy.

2. `P04.2` Ask the fisherman at the inn for his own description.

3. `P04.3` Inspect the guest's sketch and compare the three features with the newspaper archive index.

4. `P04.4` Rotate the original sketches on a fixed comparison board to match the same three distinctive architectural features.

5. `P04.5` Show the shared pattern to the doctor; confirm the witnesses had no contact.

**Progressive hint starting point:** Don't match the drawings by overall shape; compare distinctive details.

**Result:** A common impossible structure; the mystery is not just faulty equipment.

**Suggested dry exchange:** Innkeeper: They say it is a recurring dream. Edwin: Has anyone considered cancelling the subscription?

### P05 — The orphaned line

**Challenge:** Trace a line absent from the modern cable network.

**Resolution requires:** P01  
**Locations:** R04, R05, R14, R15

**Evidence and tools, before solution:** Street cabinet tags; old demolition plan; untouched cable-stub label.

**Actual play:**

1. `P05.1` Inspect the physical cut stub and its tag.

2. `P05.2` Request the old routing sheet from the municipal clerk.

3. `P05.3` Compare the two numbering conventions using the key printed on the routing sheet.

4. `P05.4` Mark the stub's true terminus on the old plan.

5. `P05.5` Return to the exchange and pin the route to the demolished church foundation.

**Progressive hint starting point:** Two numbering systems are not two different networks.

**Result:** The physical junction intersects the former church site.

**Suggested dry exchange:** Edwin: Apparently they disconnected it everywhere except where it mattered.

### P06 — A very unhelpful permit

**Challenge:** Get lawful access to the building records without pretending to be somebody else.

**Resolution requires:** P02, P03  
**Locations:** R06, R14, R15

**Evidence and tools, before solution:** Work order; permit form; anomaly evidence; demolition site reference from building plan.

**Actual play:**

1. `P06.1` Ask reception why the restricted archive was sealed.

2. `P06.2` Read the permit categories and find the designation for utility faults.

3. `P06.3` Enter the correct site reference from the old hospital plan.

4. `P06.4` Attach the dated message and bell evidence to the work order; present the correct permit request.

5. `P06.5` Receive the archive clearance and an escort offer.

**Progressive hint starting point:** The building's current use and original site are recorded under different file numbers.

**Result:** Legitimate restricted-archive access; no bribery or pointless errands.

**Suggested dry exchange:** Clerk: You haven't filled in the purpose of the investigation. Edwin: Finding out the purpose of the investigation.

### P07 — The two Kingsports

**Challenge:** Reconcile the dream structure with a demolished street on a historical plan.

**Resolution requires:** P04, P05, P06  
**Locations:** R11, R14, R16

**Evidence and tools, before solution:** Three matched dream details, 1890s street plan, old cable terminal map.

**Actual play:**

1. `P07.1` Spread the dream sketch and historic plan on the map table.

2. `P07.2` Identify the church tower, distinctive arch and stone well on both.

3. `P07.3` Use the cable terminus to orient the unknown drawing.

4. `P07.4` Overlay the plan and sketch; the modern building occupies the same site as the impossible street.

5. `P07.5` Explain the evidence to Mabel and decide to inspect below Central Hill.

**Progressive hint starting point:** Three fixed landmarks are enough to identify an area without guessing.

**Result:** Act I conclusion: a real location is present in incompatible historical states.

**Suggested dry exchange:** Edwin: That's a very nice plan. It would be even nicer if the town had agreed to it.

## Act II — Two Kingsports

### P08 — The map that remembers

**Challenge:** Determine the entrance to a vanished lane from the survey of surviving landmarks.

**Resolution requires:** P07  
**Locations:** R16, R17, R22

**Evidence and tools, before solution:** Historic plan, present street survey, dated gravestone alignment and well.

**Actual play:**

1. `P08.1` Find the demolished lane on the old map.

2. `P08.2` Inspect the surviving well and a cemetery wall whose orientation remains constant.

3. `P08.3` Collect the modern survey tracing from the map room.

4. `P08.4` Align the common points on the map table rather than streets that have changed.

5. `P08.5` Mark the route beneath the hospital and enter the approved works.

**Progressive hint starting point:** Align enduring objects, not the street names.

**Result:** The service entrance position becomes known.

**Suggested dry exchange:** Edwin: An entire street, mislaid. I hope they haven't been charging rates on it.

### P09 — The sealed works

**Challenge:** Open the disused service door using the correct maintenance tool and safe access route.

**Resolution requires:** P08  
**Locations:** R18, R19, R20

**Evidence and tools, before solution:** Bay plate; labelled spare handle; contractor's diagram.

**Actual play:**

1. `P09.1` Inspect the service gate and its removable maintenance handle fitting.

2. `P09.2` Find the matching handle marked for the gate in the construction store.

3. `P09.3` Read the contractor's note about the safe upper passage and blocked lower stair.

4. `P09.4` Use the matching handle on the service gate, not the lower flooded door.

5. `P09.5` Walk through and mark the safe corridor as a return route.

**Progressive hint starting point:** The gate plate and handle have matching labels; the lower stair warning is explicit.

**Result:** Repeatable access to the basement without a timed water puzzle.

**Suggested dry exchange:** Keane: Nobody's opened that for twenty years. Edwin: That should save us the trouble of closing it again.

### P10 — The light that casts nothing

**Challenge:** Demonstrate that the strange light behind the brickwork is not a normal lamp.

**Resolution requires:** P09  
**Locations:** R20, R21

**Evidence and tools, before solution:** Ordinary lantern; two white test cards; labelled shadow example.

**Actual play:**

1. `P10.1` Inspect the apparent reflection and test the ordinary lantern on a card.

2. `P10.2` Collect a second card and place it beside the strange light.

3. `P10.3` Compare the result: ordinary light warms and casts a shadow; the strange light does neither.

4. `P10.4` Mark the anomalous source location on the basement sketch.

5. `P10.5` Ask Keane to witness the test; the bricked doorway briefly reveals a second arch.

**Progressive hint starting point:** Test a known light and compare it to the unexplained one.

**Result:** A reversible visual test for detecting the threshold later.

**Suggested dry exchange:** Edwin: It gives off light but no heat. At last, an improvement on the British winter.

### P11 — The buried surveyor's seal

**Challenge:** Establish that an impossible artifact came from a sealed historical context.

**Resolution requires:** P07  
**Locations:** R17, R22, R23, R24

**Evidence and tools, before solution:** Grave-office inventory, surveyor's estate record, a brass seal in Wren's cabinet.

**Actual play:**

1. `P11.1` Inspect the recorded burial inventory and its distinctive seal impression.

2. `P11.2` Ask Ruth who recorded the inventory and when the grave was last opened.

3. `P11.3` Inspect Wren's publicly displayed brass seal: notch, initials and maker mark.

4. `P11.4` Make an impression using the provided stationery; compare it to the historical impression.

5. `P11.5` Cross-check the unsurrendered object with the burial record; record a contradiction without opening the grave.

**Progressive hint starting point:** Compare a distinctive damaged detail, not just a similar object.

**Result:** Physical evidence that artifacts may appear from another historical layer.

**Suggested dry exchange:** Edwin: I dislike a man who takes his paperwork to the grave. More so if it comes back.

### P12 — A letter in the wrong hand

**Challenge:** Read Wren's concealed note without arbitrarily hacking a cipher.

**Resolution requires:** P11  
**Locations:** R24, R25

**Evidence and tools, before solution:** Public diary index; private shorthand legend in the desk's correspondents list; repeated salutation.

**Actual play:**

1. `P12.1` Ask Wren about the surveyor and observe a contradictory explanation.

2. `P12.2` Inspect the folded shorthand message he leaves on the public correspondence stand.

3. `P12.3` Find the shorthand key on the correspondence index; confirm a known word by its repeated pattern.

4. `P12.4` Decode the short message using the supplied substitution choices on a stable card.

5. `P12.5` Compare the decoded passage with the family notice: his missing sister is apparently calling to him.

**Progressive hint starting point:** A repeated phrase and the desk's key give the substitution; no letter guessing.

**Result:** Wren's human motive and the planned return signal.

**Suggested dry exchange:** Edwin: People become remarkably fond of secrecy when they have nothing pleasant to say.

### P13 — The wrong edition

**Challenge:** Use a damaged translation and a separate scholarly index to identify a missing passage.

**Resolution requires:** P07  
**Locations:** R26, R27

**Evidence and tools, before solution:** Facsimile catalog entry, damaged English abstract, Latin passage reference; Armitage's gloss notes.

**Actual play:**

1. `P13.1` Present the investigative evidence and request a narrow consultation at Miskatonic.

2. `P13.2` Inspect the English extract's missing pagination and the Latin catalogue.

3. `P13.3` Use the shared opening phrase and marginal reference rather than matching page numbers.

4. `P13.4` Align the parallel fragments to distinguish opening from sealing language.

5. `P13.5` Ask Armitage to verify the gloss; record the principle of the gate and the importance of local conditions.

**Progressive hint starting point:** Page numbers differ among editions; compare the same passage and its index.

**Result:** Yog-Sothoth is a genuine mythos connection; an original local sealing principle, not a universal spell.

**Suggested dry exchange:** Armitage: We don't lend that volume. Edwin: A decision I find increasingly reasonable.

### P14 — The bell's missing beat

**Challenge:** Identify the threshold's local signal rather than playing a musical guessing game.

**Resolution requires:** P03, P10, P13  
**Locations:** R07, R21, R27

**Evidence and tools, before solution:** Bell register, observed pulse marks on paper, scholarly warning distinguishing signal and response.

**Actual play:**

1. `P14.1` Inspect the dated pulse recording available at the switchboard.

2. `P14.2` Compare the ordinary bell pattern from the register.

3. `P14.3` Read the note on a repeated return pulse occurring only at the anomalous arch.

4. `P14.4` Select and label the extra pulse on the visually annotated sequence.

5. `P14.5` Test the pattern against the doorway: the added pulse corresponds to the brief change of view.

**Progressive hint starting point:** The difference between the two patterns matters, not musical pitch.

**Result:** A repeatable local observable trigger; caption and named events equivalent to sound.

**Suggested dry exchange:** Edwin: A bell with an echo. Most echoes have the decency to come afterwards.

### P15 — Open the wrong street

**Challenge:** Reveal the old street by aligning a known reference and respecting the non-return warning.

**Resolution requires:** P08, P09, P10, P11, P12, P13, P14  
**Locations:** R16, R21

**Evidence and tools, before solution:** Aligned map, cold-light test, matched seal, Wren's note, annotated pulse, scholarly gloss.

**Actual play:**

1. `P15.1` Identify the threshold stone from the surviving map anchor.

2. `P15.2` Use the seal impression to recognise its matching local reference marks.

3. `P15.3` Review the observed pulse sequence and the warning against completing the return signal.

4. `P15.4` Move the two fictional alignment markers to their demonstrated reference positions; leave the return marker untouched.

5. `P15.5` Open the threshold safely and step into the older town with the retreat route kept visible.

**Progressive hint starting point:** Everything needed has been observed in separate branches; the player must infer the safe combination.

**Result:** Act II: the older Kingsport is accessible. No claim that the whole universe follows this rule.

**Suggested dry exchange:** Edwin: Shall we put this down as an alternative route, then?

## Act III — The old church

### P16 — The street that folds

**Challenge:** Navigate a spatial contradiction, not a maze of trial and error.

**Resolution requires:** P15  
**Locations:** R28, R29, R32

**Evidence and tools, before solution:** Historic map, street sign and church spire, two views of the same arch.

**Actual play:**

1. `P16.1` Compare the view from the hillside with the historic map.

2. `P16.2` Examine the arch from each side and record its symbol and relation to the spire.

3. `P16.3` Label the two apparently opposite entrances by destination, not compass bearing.

4. `P16.4` Choose the route that preserves the shared landmark relationships.

5. `P16.5` Reach Market Square and add a reliable named shortcut for later journeys.

**Progressive hint starting point:** Directions change, landmark relationships remain consistent.

**Result:** Safe passage in the old town; accessible shortcuts.

**Suggested dry exchange:** Edwin: North is apparently a matter of opinion.

### P17 — The family account

**Challenge:** Discover which historical rite the family records actually describe.

**Resolution requires:** P16  
**Locations:** R30, R31, R33

**Evidence and tools, before solution:** Front-door seal, guest book, family chronology and grave markers.

**Actual play:**

1. `P17.1` Match the house's historic seal to the family account in the journal.

2. `P17.2` Speak to the watchful attendant, who offers the old guest book in exchange for the correct archival reference, not a password.

3. `P17.3` Read the dates and compare three named grave inscriptions in the churchyard.

4. `P17.4` Arrange rite entries from earliest to latest to identify a missing century rather than a new ritual date.

5. `P17.5` Show the completed chronology to Ruth when returning or by prepared correspondence; record the authentic tradition.

**Progressive hint starting point:** Dates and recorded names establish which ceremony is being imitated.

**Result:** Wren's forced opening is not the original ancient tradition.

**Suggested dry exchange:** Edwin: A hundred years between meetings. An excellent committee.

### P18 — The false reflection

**Challenge:** Discover a hidden access point because two ordinary-looking architectural details cannot coexist.

**Resolution requires:** P16  
**Locations:** R33, R34, R35

**Evidence and tools, before solution:** Plan cross-section; pillars; cold-light card; unusual reflection in polished plate.

**Actual play:**

1. `P18.1` Inspect the nave's two recorded pillar numbers.

2. `P18.2` Compare their spacing against the cross-section and the reflection beside the crypt.

3. `P18.3` Use the cold-light card to distinguish normal lamp from anomalous reflection.

4. `P18.4` Align the plan's sightlines with the actual pillar numbering; identify the stable rather than reflected stair.

5. `P18.5` Choose the stable crypt stair, retaining the return marker.

**Progressive hint starting point:** A reflected pillar seems real but fails the same light test previously taught.

**Result:** Access to crypt and the genuine subterranean route.

**Suggested dry exchange:** Edwin: It's the first church I've visited where the architecture has theological objections.

### P19 — The old ledger's two halves

**Challenge:** Recover a coherent historical record split across different places.

**Resolution requires:** P17, P18  
**Locations:** R31, R35, R36

**Evidence and tools, before solution:** Incomplete ledger leaf, rubbing paper, carved inventory marks and page index.

**Actual play:**

1. `P19.1` Read the damaged historical ledger in the library.

2. `P19.2` Take the blank tracing sheet offered beside the ledger.

3. `P19.3` Trace the inventory marks at the bottom of the crypt stair.

4. `P19.4` Align the tracing with the torn ledger index and match the missing entry by notch and number.

5. `P19.5` Read the complete entry: the watchers' marker identifies a place, not a magic word.

**Progressive hint starting point:** The tear and inventory notches agree; no random page scrabbling.

**Result:** Location of the older survey reference in the chambers below.

**Suggested dry exchange:** Edwin: Someone really must introduce this family to duplicates.

### P20 — The place beneath the sea

**Challenge:** Establish that the subterranean stone predates the human church.

**Resolution requires:** P18, P19  
**Locations:** R36, R37, R38, R40

**Evidence and tools, before solution:** Natural stratigraphy drawing, carvings, 1920s survey sketches, original chamber reference.

**Actual play:**

1. `P20.1` Inspect the transition from human masonry to carved rock.

2. `P20.2` Collect the survey sketch from its marked cabinet.

3. `P20.3` Compare carving orientation against the older stratum beneath the river landing.

4. `P20.4` Apply the survey reference to identify the structurally stable chamber route.

5. `P20.5` Reach the survey chamber and record that human ritual was built around something vastly older.

**Progressive hint starting point:** Compare the layers of construction rather than attributing the stone to the church builders.

**Result:** The threshold's origin is ancient and remains unknown; a reliable physical reference.

**Suggested dry exchange:** Edwin: That's rather older than the warranty.

### P21 — The voice on the line

**Challenge:** Test whether the underground voice obeys the same rules as the normal network.

**Resolution requires:** P15, P16  
**Locations:** R07, R37, R39

**Evidence and tools, before solution:** Mabel's trusted test code, dated response slips, annotated return line sequence.

**Actual play:**

1. `P21.1` Arrange a neutral written test phrase with Mabel; write it down first.

2. `P21.2` Send the agreed phrase through the ordinary line at the prepared terminal.

3. `P21.3` Compare the underground reply, which arrives with a changed timestamp and repeats an untransmitted alternative.

4. `P21.4` Return to verify Mabel's own logged response using both strips.

5. `P21.5` Mark the contradictions; the underground voice can imitate the familiar but cannot be assumed to be Mabel.

**Progressive hint starting point:** A matching voice is not proof; inspect the independent receipts.

**Result:** The player knows some messages are untrustworthy; keep both records.

**Suggested dry exchange:** Edwin: Two replies. One legitimate and one rather keen to be.

### P22 — Wren's last hope

**Challenge:** Find why Wren is trying to force a connection and distinguish actual memory from an impersonation.

**Resolution requires:** P12, P17, P21  
**Locations:** R24, R25, R31

**Evidence and tools, before solution:** Original family letter, guest chronology, inconsistent response slips.

**Actual play:**

1. `P22.1` Compare Wren's decoded note to his sister's genuine family letter.

2. `P22.2` Find the single concrete private fact contradicted by the reply.

3. `P22.3` Ask Wren to explain the difference and reveal what he hopes to recover.

4. `P22.4` Present the original letter and independent line contradiction together.

5. `P22.5` Convince him the sender is not necessarily his sister; he provides his attempted alignment note.

**Progressive hint starting point:** Do not accuse based on resemblance or ancestry; compare what was actually written and observed.

**Result:** Human antagonist becomes a frightened ally; his alignment note unlocks further evidence.

**Suggested dry exchange:** Wren: I thought I might put things right. Edwin: Let's start by not making them worse.

### P23 — The missing countermark

**Challenge:** Reconstruct the local way to stabilise the gate, using source evidence instead of inventing a ritual.

**Resolution requires:** P19, P20, P22  
**Locations:** R38, R39, R40

**Evidence and tools, before solution:** Survey reference, carved marks, Wren's attempt, scholarly gloss.

**Actual play:**

1. `P23.1` Examine the reference mark in the survey chamber.

2. `P23.2` Compare Wren's alignment note with the carvings and the closing-language gloss.

3. `P23.3` Identify the omitted countermark from the matching older record.

4. `P23.4` Use the supplied overlay to work out the correct relation of the three markers.

5. `P23.5` Test the relation on an inert replica: it closes the little visual slit, rather than energising it.

**Progressive hint starting point:** The lesson from the wrong edition supplies meaning; the test confirms before anything irreversible.

**Result:** Act III: proven local closing relation and a safe model to use in the finale.

**Suggested dry exchange:** Edwin: We have a procedure. It is not, regrettably, one covered by the manual.

## Act IV — The drowned hour

### P24 — Clear the ward

**Challenge:** Guide the hospital evacuation by resolving a spatial problem with safe accessible traversal.

**Resolution requires:** P23  
**Locations:** R41, R42, R43, R44, R45

**Evidence and tools, before solution:** Ward route plan, anomalous crossing map, nurse's knowledge of mobility needs.

**Actual play:**

1. `P24.1` Speak to Dr Hale and inspect the emergency route board.

2. `P24.2` Map the old-world overlap against the hospital's stair and annex.

3. `P24.3` Walk the marked safe service passage and verify the destination rather than using the flooded stair.

4. `P24.4` Place the reversible detour sign at the known passage and confirm with the nurse.

5. `P24.5` Escort the group by a single cutscene after the safe route is selected; everyone reaches the shelter.

**Progressive hint starting point:** Use the surveyed path, not the alarm's misleading arrows.

**Result:** All patients safe; no timer, reflex check or individual escort chores.

**Suggested dry exchange:** Edwin: We'll be using the emergency exit as intended. That's one encouraging development.

### P25 — One place in two times

**Challenge:** Identify a stable anchor on both sides of the aperture.

**Resolution requires:** P20, P23  
**Locations:** R40, R46, R47

**Evidence and tools, before solution:** Survey reference, present plan, matching marks on old and new stone.

**Actual play:**

1. `P25.1` Inspect each stone marker in the vestibule.

2. `P25.2` Compare present and older location maps using the stable survey reference.

3. `P25.3` Record the matching unaltered reference mark.

4. `P25.4` Align the two fictional locator discs to that same reference.

5. `P25.5` Verify the aperture holds still; the route back always remains available.

**Progressive hint starting point:** Do not match appearances of eras; match a location that exists in both.

**Result:** Localized threshold stabilised for a controlled attempt, not cosmic reality explained.

**Suggested dry exchange:** Edwin: A location that stays where it's put. Marvellous.

### P26 — The return that must not return

**Challenge:** Identify the dangerous return path with an in-world logical test.

**Resolution requires:** P14, P21, P23  
**Locations:** R46, R48

**Evidence and tools, before solution:** Earlier pulse annotation, original letter, inert test model with marked positions.

**Actual play:**

1. `P26.1` Inspect the return marker and the unchanged survey anchor.

2. `P26.2` Compare the signal and response traces, using the earlier tested pattern.

3. `P26.3` Identify the extra return pulse on the panel's labelled observation card.

4. `P26.4` Choose the tested non-return alignment while leaving the return channel unlinked.

5. `P26.5` Verify by the model's visual shutter and caption that the echo stops without opening wider.

**Progressive hint starting point:** The additional response pulse, not the bell's volume, identifies the dangerous relation.

**Result:** Return path can be interrupted locally; no real electronic instructions.

**Suggested dry exchange:** Edwin: An answering service we'd be better off leaving unanswered.

### P27 — The seal procedure

**Challenge:** Work out the safe order to close the threshold, by combining three independently discovered rules.

**Resolution requires:** P13, P23, P25, P26  
**Locations:** R47, R48, R49

**Evidence and tools, before solution:** Closing-language gloss, old countermark, stable anchor and interrupted return observation.

**Actual play:**

1. `P27.1` Read the closing relation, not the earlier opening fragment.

2. `P27.2` Compare the position of the old countermark with the marked reference.

3. `P27.3` Arrange three labelled procedure cards: establish reference, interrupt return, align closing mark.

4. `P27.4` Check the reconstructed order on the inert model with clear explanatory feedback.

5. `P27.5` Record the procedure as valid; keep all choices possible until confirmed.

**Progressive hint starting point:** The puzzle is order and cause, never reciting unfamiliar occult language.

**Result:** Validated sealing procedure unlocks final closure.

**Suggested dry exchange:** Edwin: I refuse to recite anything I can't put in a risk assessment.

### P28 — The one-way watch (optional)

**Challenge:** Optional: prove there is a defensible way to keep observing while leaving the return route closed.

**Resolution requires:** P10, P21, P23, P25, P26  
**Locations:** R38, R46, R48

**Evidence and tools, before solution:** Cold-light observation, independent response test, alternate isolation note from marked archive folder.

**Actual play:**

1. `P28.1` Read the optional observation-only revision and compare it with the original diagram.

2. `P28.2` Bring the cold-light card back to the inert model.

3. `P28.3` Match the revision's observation mark to the already-tested closed return position.

4. `P28.4` Test the observation-only model using labelled controls; a distinct harmless view appears without widening the slit.

5. `P28.5` Save the result as extra evidence, unlocking a qualified watch ending.

**Progressive hint starting point:** The alternative needs an extra document and a test, not a secret trick.

**Result:** Optional second ending; uncertainty remains, and safe closure does not require it.

**Suggested dry exchange:** Edwin: Observe, don't interfere. A principle I wish the universe would adopt.

### P29 — The last message

**Challenge:** Recognise the apparently urgent final request to undo the return isolation as untrustworthy.

**Resolution requires:** P21, P22, P26  
**Locations:** R48, R49

**Evidence and tools, before solution:** Mabel's authenticated receipt, genuine sister's letter, observation chart, final contradictory strip.

**Actual play:**

1. `P29.1` Inspect the final strip and its request to close the return contact.

2. `P29.2` Compare its date and sign-off against the independent trusted receipt.

3. `P29.3` Compare its claim about Wren's sister to the original letter and tested contradiction.

4. `P29.4` Identify the inconsistency in the journal and show it to Wren.

5. `P29.5` Choose to disregard the instruction; Wren steps back, leaving the player free to decide.

**Progressive hint starting point:** The sender's claim contradicts reliable evidence; no reaction timer.

**Result:** The player can make an informed decision despite manipulation.

**Suggested dry exchange:** Edwin: A remarkably pushy telegram, considering I never asked for it.

### P30 — The drowned hour

**Challenge:** Complete the actual local gate-closing puzzle and choose the ending; no combat against a deity.

**Resolution requires:** P24, P25, P26, P27, P29  
**Locations:** R47, R49, R50

**Evidence and tools, before solution:** All required evidence and validated procedure; optional P28 proof.

**Actual play:**

1. `P30.1` Review the verified procedure in the journal or by speaking to Wren.

2. `P30.2` Select the stable reference and confirm its visual marker.

3. `P30.3` Interrupt the return using the already demonstrated relation.

4. `P30.4` Align the closing mark and verify the local aperture is controllable.

5. `P30.5` Choose Seal, Observe only if P28 passed, or Cross deliberately; confirm the consequences.

**Progressive hint starting point:** The final alignment repeats the learned rule with no extra guess or timing demand.

**Result:** Three exclusive conclusions; the cosmic source remains unknowable.

**Suggested dry exchange:** Edwin, after sealing: I'll report the line as disconnected. I suspect that's sufficient detail.

## Location register (50 bespoke illustrated screens)

Every screen has a narrative, puzzle, traversal or ending function. R01 and R50 are important intro/ending spaces; not all 50 are mandatory stops. Preserve quick travel to known connected destinations, with visual walking when desired. Travel between Kingsport and Miskatonic is a story-consistent journey, not a map teleport into locked rooms.

| Room | Scene | Purpose |

|---|---|---|

| R01 | Arrival pier | Intro: work order, first strange audible/captioned bell; short return-route flavour. |

| R02 | Harbour office | Independent ship log, Ellis; P02. |

| R03 | Cable office counter | Mabel, receipt seals, cables; P01–02. |

| R04 | Exchange test bench | Isolated test strip, maps; P01, P05. |

| R05 | Cable cabinet lane | Physical abandoned line and tags; P01, P05. |

| R06 | Hospital reception | Work-order rules, reception staff; P03, P06. |

| R07 | Hospital switchboard | Written bell pattern, signal ledger; P01, P03, P14, P21. |

| R08 | Ward corridor | Patient sketch with permission, doctor; P03–04. |

| R09 | Town clock chamber | Independent clock ledger and timestamp; P02. |

| R10 | Newspaper counter | Archivist, press reading room access; P04. |

| R11 | Newspaper archive | 1925 report, old photographs and plans; P04, P07. |

| R12 | Inn parlour | Fisherman's account and dry local banter; P04. |

| R13 | Inn guest room | Consenting guest's dream tracing; P04. |

| R14 | Central Hill square | Church footprint, present hospital facade and route; P03/P05–07. |

| R15 | Municipal archive desk | Correct permits, historic routes; P05–06. |

| R16 | Survey map room | Overlay board, historic and present maps; P07–08, P15. |

| R17 | Old deeds vault | Surveyor's estate and historic plans; P08, P11. |

| R18 | Construction store | Marked gate handle and supplies; P09. |

| R19 | Cellar stair | Access hatch, warning plate; P09. |

| R20 | Boiler corridor | Ordinary lantern, cards, access stub; P09–10. |

| R21 | Bricked doorway | Anomalous light, pulse and first gate; P10, P14–15. |

| R22 | Cemetery entrance | Dated landmarks, old wall; P08, P11. |

| R23 | Grave office | Permit-safe burial inventory (no excavation); P11. |

| R24 | Wren house foyer | Displayed seal and family records; P11–12, P22. |

| R25 | Wren study | Correspondence stand, shorthand key and family letter; P12, P22. |

| R26 | Miskatonic reading room | Armitage consultation, limited concordance; P13. |

| R27 | University catalogue room | Scholarly index and return-pulse notes; P13–14. |

| R28 | Echo hillside | Compare sightline and modern skyline; P16. |

| R29 | Echo Green Lane | Impossible arch, stable sign; P16. |

| R30 | Echo house threshold | Family seal and attendant; P17. |

| R31 | Echo house library | Guest book, ledger leaf and account; P17, P19, P22. |

| R32 | Echo Market Square | Two vistas of the same landmark; P16. |

| R33 | Old churchyard | Grave records and pillar references; P17–18. |

| R34 | Church nave | Old architecture and cross-section; P18. |

| R35 | Crypt | False reflection, inventory marks; P18–19. |

| R36 | Rock stair | Human masonry to older carving; P19–20. |

| R37 | Underground river landing | Ancient architecture and return terminal; P20–21. |

| R38 | Cold flame vault | Anomalous light and old observation echoes; P23, P28. |

| R39 | Ritual alcove | Underground response and countermark; P21, P23. |

| R40 | Old survey chamber | Reference mark, overlay and inert model; P20, P23, P25. |

| R41 | Ward annex | Evacuation need and route board; P24. |

| R42 | Service passage | Verify safe hospital passage; P24. |

| R43 | Flooded stair | Blocked route visually explained; P24 (no timed hazard). |

| R44 | Roof access | Safe route survey and sign location; P24. |

| R45 | Quay shelter | Evacuation destination and later shortcut; P24. |

| R46 | Relay antechamber | Return observation, inert test model; P25–26, P28. |

| R47 | Anchor vestibule | Two local reference markers; P25, P27, P30. |

| R48 | Return gallery | Response test panel, optional revision; P26–29. |

| R49 | Gate chamber | Final strip, closing mark and decision; P27, P29–30. |

| R50 | Final overlook | Ending-specific vistas and last exchange; P30. |

## Testing and pacing

Target ~45 min Act I, 45 Act II, 50 Act III, 40 Act IV (180 total). The first five minutes should contain a meaningful choice or interaction and a reveal. Several multi-region lead chains run concurrently: P02/P03/P04/P05, P08/P11/P13, P17/P18/P21, and P24/P25/P26. Gates are not extra puzzles. The 30 chains vary in length and ambition; P28 is optional, so a straightforward completion uses 29. Assess whether players can articulate why a solution works, not whether they memorise a walkthrough. Give graduated hints: goal, relevant evidence, suggested action. Never reveal hints automatically except the initial tutorial and repeated request. No target based on time for switch players.

Abstract checks performed: all 157 nodes form an acyclic and reachable prerequisite graph; every mandatory puzzle and Seal/Cross ending remains reachable with P28 removed. The Observe ending requires P28; all terminal outcomes are explicitly mutually exclusive. This is **not** proof of AGS-level solvability or actual playtime. Implementation still needs state-space tests with real inventory and room states (including revisits and order variation), scripts, save/load, route permissions and physical switch playtests. Need enough clue variety and meaningful combinations; revise weak match-and-read cards after blind tests.

## Primary Lovecraft sources and provenance

- [The Festival](https://www.hplovecraft.com/writings/texts/fiction/f.aspx): alternate old Kingsport, old maps, objects from historical contexts and underground river, cold flame. New incident is original.

- [The Silver Key](https://www.hplovecraft.com/writings/texts/fiction/sk.aspx): glimpse of church already demolished for hospital; temporal discontinuity, memories/prophecy and Carter’s disappearance.

- [The Dunwich Horror](https://www.hplovecraft.com/writings/texts/fiction/dh.aspx): Yog-Sothoth/time/gates, Armitage, variant editions and encoded records. Our sealing mechanics are invented.

- [The Call of Cthulhu](https://www.hplovecraft.com/writings/texts/fiction/cc.aspx): independent 1925 dream reports and media evidence, anomalous angles. No Cthulhu boss.

- [The Statement of Randolph Carter](https://www.hplovecraft.com/writings/texts/fiction/src.aspx): technologically mediated unknown voice and identity uncertainty.

- [The Temple](https://www.hplovecraft.com/writings/texts/fiction/te.aspx) and [The Music of Erich Zann](https://www.hplovecraft.com/writings/texts/fiction/mez.aspx): ancient undersea spaces and boundary phenomena; no copied music or verbatim story scenes.

- [Notes on Writing Weird Fiction](https://www.hplovecraft.com/writings/texts/essays/nwwf.aspx): chronological synopsis vs. narration order, realism around a central marvel, atmosphere over action.

- Adventure design: [Gilbert on puzzle dependency charts](https://www.grumpygamer.com/puzzle_dependency_charts/), [Fernández-Vara and Osterweil on insight](https://hdl.handle.net/1721.1/100238).

We use original text/world material from 1920s works; check edition and jurisdiction before distributing any copied prose or illustration. No modern tabletop/adaptation lore, trademarked art or protected recordings needed. All game-specific puzzle cards, characters aside from established mythos figures, sample dialogue and visual designs are original proposals.
