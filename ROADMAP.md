# Speed Math Roadmap

## Goal
Build a kid-first math fluency game with a clear `Scaffold -> Mastery` loop:
- Scaffold lessons teach concepts with strong visuals and guided inputs.
- Castle lessons are replayable mastery challenges where students can chase personal bests.

## Where We Are Now
- Core engine is stable: 10-problem runs, timer, stars, PB records.
- Main content exists for:
  - `Counting`
  - `Grouping`
  - `Bigger Numbers` (bases/place value/representation)
  - `Addition` (newly added after Bigger Numbers)
- Visual quality improved, but lesson structure is still mostly flat (set-by-set, not zone-driven yet).

## Product Direction (Next)

### 1) Introduce Zones + Castles
- Organize lessons into `Zones` (learning arcs).
- Each zone gets:
  - 3-6 scaffold lessons (concrete to abstract)
  - 1 castle lesson (harder, clean, speed-focused, replayable)
- Keep castles always available once unlocked; do not over-gate.

### 2) Keep Two Learning Modes Explicit
- `Warmup mode`: guided, labeled, forgiving thresholds.
- `Mastery mode` (castle): minimal scaffolding, tighter thresholds, strongest replay loop.
- Result screens should suggest warmups when castle performance drops.

### 3) Tighten Difficulty + Rewards
- Continue threshold tuning per lesson (no global multipliers).
- Make last stars meaningfully hard, especially in castles.
- Track and display:
  - best run
  - recent trend
  - castle personal best per zone

## Proposed Zone Structure (v1)

1. `Zone 1: Counting`
- Scaffolds: blocks intro, block counting variants
- Castle: mixed counting sprint

2. `Zone 2: Grouping`
- Scaffolds: make groups, leftovers, self-grouping
- Castle: mixed grouping + remainder sprint

3. `Zone 3: Bigger Numbers`
- Scaffolds: layers of grouping, place cards, base-labeled cards
- Castle: represent/compose numbers across bases

4. `Zone 4: Addition`
- Scaffolds: combine counting -> no carry -> make a ten -> carry intro
- Castle: mixed addition ladder (1d to 4d emphasis by progression)

## Implementation Plan

### Phase A: Content/Metadata Refactor
- Add generator metadata:
  - `zoneId`
  - `lessonType` (`scaffold` | `castle`)
  - `recommendedBefore` (optional back-links)
- Build a zone registry file for ordering and display names.

### Phase B: Home UI Update
- Show zones as primary units.
- Nest lessons under each zone with castle visually distinct.
- Keep fast start: one click to resume last lesson or replay castle.

### Phase C: Castle Systems
- Add castle badge/state per zone (best stars + PB).
- Add castle result hints: “practice this scaffold lesson next”.
- Tune castle thresholds to be stricter than warmups.

### Phase D: Quality Pass
- Visual consistency pass on all diagrams by base/lesson.
- Mobile/desktop layout checks for every lesson.
- Threshold calibration pass with target solve-time bands by age/level.

## Success Criteria
- Students can follow a clear path in each zone without external instruction.
- Castle lessons become the main replay surface for mastery.
- Warmups remain available and useful, not redundant.
- PB improvement is visible over repeated runs.
