# The Drowned Hour: puzzle map

Full spoilers. Eighteen puzzles in four acts. **P01 to P05 are built.** P06 onwards is the plan in [PUZZLE-REDESIGN.md](PUZZLE-REDESIGN.md), which has each puzzle in full.

- [The whole game](#the-whole-game)
- [Ideas that come back](#ideas-that-come-back)
- [Inside the built puzzles](#inside-the-built-puzzles)
- [The thread from one puzzle to the next](#the-thread-from-one-puzzle-to-the-next)

## The whole game

![The eighteen puzzles in order, opening out and coming back together in each act](puzzle-map.svg)

Puzzles side by side are open at the same time, in any order. A player who is stuck on one can go and do another. Each brings a piece of the puzzle they meet at.

| Open together | What each one brings | They meet at |
|---|---|---|
| P04, P05 | The well in the old street; the same well in today's square | **P06**: only the well is in both towns |
| P07, P08, P09 | The arch and the lamp; the seal; the message asking for Edwin | **P10**: the arch needs all three |
| P11, and P12 then P13 | The trick that later clears the ward; the way down to the stairs | **P14**: the stairs under the church |
| P15, P16 | An empty ward; a door held from both sides | **P17**: the last message |

P01 to P03 stay in a line, to teach the player how the place behaves. P06, P10, P14 and P17 are the turning points of the story, so everyone reaches them in the same order.

**This order is a proposal.** In the game as built, P05 opens after P04. Opening them together means that Line 7 starts ringing as soon as P03 is solved, and that the bell counts the puzzles solved instead of having its number written into each scene.

## Ideas that come back

The player learns the place by meeting an idea small, then again larger. An arrow means the first puzzle teaches something that the second one needs.

```mermaid
flowchart LR
  P01["P01 It answers<br/>before you ask"] --> P09["P09 The letters"]
  P02["P02 A message comes true,<br/>but you choose how"] --> P09
  P02 --> P16["P16 Two times"]
  P02 --> P17["P17 The last message"]
  P03["P03 The bell counts"] --> P11["P11 It bells whenever<br/>Edwin works something out"]
  P04["P04 The widow's well"] --> P05["P05 The line<br/>goes down the well"]
  P05 --> P06["P06 The well<br/>is in both towns"]
  P08["P08 The one seal"] --> P10["P10 The seal<br/>turns the arch"]
  P08 --> CROSS(["Cross: Edwin's grave"])
  P10 --> P17
  P11 --> P15["P15 The ninth patient"]
  P01 --> P18["P18 Edwin sends<br/>every message"]
  P02 --> P18
  P17 --> P18
  classDef built fill:#f0c766,stroke:#7a4b12,color:#22150a
  classDef planned fill:#3f5878,stroke:#a9c3e0,color:#ffffff
  classDef ending fill:#5b3350,stroke:#e2b2cf,color:#ffffff
  class P01,P02,P03,P04,P05 built
  class P06,P08,P09,P10,P11,P15,P16,P17,P18 planned
  class CROSS ending
```

## Inside the built puzzles

Taken from the rules in [`playtest/story.js`](../playtest/story.js). Gold steps must be done. Grey steps are clues, and can be skipped. A dotted arrow goes back to try again.

### P01 The impossible circuit

*What is making it print?* Counter and exchange.

```mermaid
flowchart LR
  A["Ask Mabel<br/>about Line 7"] --> B["Fit a clean strip"]
  A --> C["Pull the red plug"]
  A -.- R["Fault report, maintenance card,<br/>cut cable in the lane"]
  B --> D["Wait"]
  C --> D
  D -.->|old paper, or plug in:<br/>Mabel objects| A
  D --> E["Read the strip"] --> F["Tell Mabel"]
  classDef must fill:#f0c766,stroke:#7a4b12,color:#22150a
  classDef clue fill:#d5d3da,stroke:#6b6775,color:#22202a
  class A,B,C,D,E,F must
  class R clue
```

### P02 One pew, dry

*The harbour office will burn. How do you make it wrong?* Counter and harbour office.

```mermaid
flowchart LR
  A["Read the register<br/>on the counter"] --> B["Go to the<br/>harbour office"]
  B --> S["Shut the stove:<br/>the lamp smokes"] --> L["Put out the lamp:<br/>the pew smokes"]
  B --> M["Move the pew elsewhere:<br/>the smoke follows"]
  L -.-> P
  M -.-> P
  B --> P["Put the pew<br/>in the stove"] --> F["Tell Mabel"]
  classDef must fill:#f0c766,stroke:#7a4b12,color:#22150a
  classDef clue fill:#d5d3da,stroke:#6b6775,color:#22202a
  class A,B,P,F must
  class S,L,M clue
```

### P03 The bell with no tower

*Bed four rings, and bed four is empty. What is shaking it?* Reception, night exchange and ward.

```mermaid
flowchart LR
  A["Ask Ruth"] --> G["Take the glass<br/>from the locker"]
  A --> C["Pull out the cord:<br/>it still rings"]
  G --> V["Shut the ward<br/>radiator"]
  G --> B["Push bed four aside"]
  G --> D["Glass on the desk: from the right<br/>Glass on the locker: from the left"]
  V --> S["Stand the glass<br/>where the bed was"]
  B --> S
  D -.-> S
  S --> F["Tell Ruth"]
  classDef must fill:#f0c766,stroke:#7a4b12,color:#22150a
  classDef clue fill:#d5d3da,stroke:#6b6775,color:#22202a
  class A,G,V,B,S,F must
  class C,D clue
```

### P04 Three strangers, one dream

*What are they doing?* Ward.

```mermaid
flowchart LR
  T["Ask Ruth about<br/>the feet"] -.-> W
  W["Jug to<br/>the widow"] --> K["Cord to<br/>the fisherman"]
  S["Footstool to<br/>the student"] --> K
  X["Anything else to anyone:<br/>the answer is a clue"] -.-> K
  K --> G["Stand in the gap"] --> F["Tell Ruth"]
  classDef must fill:#f0c766,stroke:#7a4b12,color:#22150a
  classDef clue fill:#d5d3da,stroke:#6b6775,color:#22202a
  class W,S,K,G,F must
  class T,X clue
```

### P05 The orphaned line

*Where does Line 7 end?* Counter, lane, hill and square.

```mermaid
flowchart LR
  A["Take the bell-set<br/>from Mabel"] --> C["Clip on at<br/>the cabinet"]
  C --> H["Try a junction: it rings<br/>from above or below"]
  H -.->|halve what is left| H
  H --> Q["Seven rings from above,<br/>eight from below"]
  Q --> W["Clip on to the well"]
  Q --> O["The junctions, the lamp<br/>and the gate"]
  O -.-> W
  W --> F["Tell Mabel"]
  classDef must fill:#f0c766,stroke:#7a4b12,color:#22150a
  classDef clue fill:#d5d3da,stroke:#6b6775,color:#22202a
  class A,C,H,Q,W,F must
  class O clue
```

## The thread from one puzzle to the next

The bell tolls five strokes for a woman, then one for each year of her age. It reached one as Edwin landed, and gains a stroke with every puzzle. Alice Wren was nineteen: the eighteenth puzzle makes nineteen.

| Puzzle | Where | What the player gains | The bell | The line Edwin did not write |
|---|---|---|---|---|
| P01 | Counter, exchange | Phantom printout | 5, then 2 | |
| P02 | Counter, harbour office | Fire warning, brass pew plate | 5, then 3 | Bed four has asked to be moved. |
| P03 | Reception, night exchange, ward | The bell is under the ward | 5, then 4 | There is a place left for me in the ring. |
| P04 | Ward | A well, a step and a bell rope in one street | 5, then 5 | The well is still there. Start from the well. |
| P05 | Counter, lane, hill, square | Line 7 goes down the well, and somebody answers | 5, then 6 | Bring the glass with you. |

Each of those last lines is a promise, and a later puzzle keeps it.
