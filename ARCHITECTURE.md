# System & Learning Repository Architecture

This document defines the structure of `slope-machine-lab`, separating **authoritative knowledge**, **deterministic calculation logic**, and **presentation** (Markdown/Obsidian and the interactive web UI).

---

## High-Level Layers

```mermaid
flowchart TD
    A["Knowledge Layer (Markdown + code/standard specs)"] --> B["Domain Schema (inputs, units, rule tables)"]
    B --> C["Pure Calculation Engine (stateless math & rule checks)"]
    C --> D["Interactive Web Calculator"]
    C --> E["Golden-vector unit tests"]
    A --> F["Obsidian Vault (MOCs, concepts, drills)"]
```

---

## 1. Knowledge Layer

All technical content is plain-text, version-controlled Markdown so it stays readable offline, diffable in Git, and portable into Obsidian:

- **Reference notes:** `README.md`, `GLOSSARY_OF_TERMS.md`, `CODE_REFERENCE.md`, `SOURCES.md`.
- **Taxonomy & governance:** `META-DATA.md`, `TAGS.md`, `MILESTONES.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`.

---

## 2. Calculation Engine Boundaries

The engine (`src/engine/engine.js`) must remain **pure, deterministic, and UI-agnostic** so the same formulas power unit tests and the browser.

### Modules

| Function | Inputs | Outputs | Invariants & Validation |
| :--- | :--- | :--- | :--- |
| `solveAll` | `sizeIn`, `lengthFt`, `slope`, `bellyIn` | drop, percent, grade, standing water, speed, `messages[]` | Throws `RangeError` outside `LIMITS` |
| `checkGrade` | `sizeIn`, `slope` | `ok`, `approval` or `fail`, plus citation | Citation returned as data |
| `profile` | state, running depth, sample count | pipe invert and water surface along the run | Surface never rises downstream |
| `standingWater` | state | depth, location, gallons, blocked | Zero when the pipe drains completely |
| `manning`, `runningDepth` | depth or flow, inside diameter, slope | speed, flow, depth | Zero flow on a level pipe |
| `makeProblem`, `gradeAnswer` | random source; typed answer | problem; result and hint | Accepts fractions, within 1/16 in |

The 3D view (`src/scene/scene.js`) draws what `profile` returns. It eases toward the current inputs and does no code checks. If WebGL is missing, the panel and practice still work.

### Model limits

- The belly is a smooth sin² sag centered on the run, 10 ft long or half of a run shorter than 20 ft.
- Standing water assumes a free outlet and an open inlet.
- The animated flow is a steady 10 gpm. On a level pipe the animation uses 1/32 in per ft so water still moves.
- Settling solids are an illustration, not a transport calculation.

---

## 3. Data Flow & Unit Discipline

1. **Single entry point:** `solveAll(input)` merges defaults, runs every module, and returns one result object plus `warnings[]`.
2. **Unit normalization:** convert inputs to base units at the engine boundary; format for display only in the presentation layer.
3. **Citations as data:** every code-based result returns the exact section/table so learners can verify the rule directly.

---

## 4. Verification Strategy

- **Golden test vectors:** validate engine outputs against published textbook problems and hand-checked worked examples (`tests/engine.test.js`).
- **Boundary tests:** invalid inputs must throw, not compute.
- **Zero-secret & clean Git policy:** no credentials in the repo; atomic, single-concern commits.
