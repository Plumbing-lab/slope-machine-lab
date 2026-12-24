---
type: dashboard
status: active
created: 2026-01-01
tags:
  - dashboard
  - home
---

# Slope Machine — Obsidian Learning Vault

> [!summary] Operating Loop
> Capture questions in `01_Inbox/`, distill atomic own-words explanations in `03_Concepts/`, organize progression in `02_MOCs/`, and prove mastery under closed-book drills in `06_Practice/`.

---

## Curriculum Maps of Content (`02_MOCs`)

1. [[MOC - Tier 1 Fundamentals]] — Total drop, grade and what uniform slope means.
2. [[MOC - Tier 2 Systems & Configurations]] — How pipe size, length and slope work together in a drain run.
3. [[MOC - Tier 3 Code & Compliance]] — Minimum slopes in CPC 708.1 and when 1/8 in per ft needs approval.
4. [[MOC - Tier 4 Troubleshooting & Diagnostics]] — Finding bellies and explaining why they hold water.

---

## Quick Launch

- **Inbox Scratchpad:** [[Inbox - Capture Scratchpad]]
- **Sources:** [[Source - Codes, Standards and Textbooks]]
- **Templates:** `90_Templates/` (Concept Note, Daily Study Log, MOC, Practice Drill, Source Note)

---

## Pocket Formula Card

| Quantity | Formula | Key Check |
| :--- | :--- | :--- |
| Total drop (in) | length (ft) × slope (in per ft) | 30 ft at 1/4 falls 7 1/2 in |

---

## Vault Architecture

| Folder | Role | Graph Color |
| :--- | :--- | :--- |
| `01_Inbox/` | Fast capture & unsorted questions (default new-note folder) | Uncolored |
| `02_MOCs/` | Tiered curriculum navigation hubs | Red |
| `03_Concepts/` | Atomic Feynman-style concept notes | Green |
| `04_Sources/` | Codes, standards, textbooks | Yellow |
| `05_Daily/` | Daily study logs (`YYYY-MM-DD`) | Blue |
| `06_Practice/` | Closed-book drills and mistake logs | Purple |
| `90_Templates/` | Core Obsidian note templates | Excluded |
| `99_Assets/` | Diagrams, photos, PDFs | Excluded |

---

## Live Vault Queries *(Native Obsidian Search)*

### Inbox Triage
```query
path:"01_Inbox"
```

### Concepts Still at `seedling`
```query
path:"03_Concepts" "status: seedling"
```

### Drills Not Yet Passed
```query
path:"06_Practice" "passed: false"
```

---

## Maturity & Confidence Scale

- **Lifecycle:** `seedling` (first draft) → `budding` (linked + worked example) → `evergreen` (passed closed-book recall)
- **Confidence (`1–5`):**
  1. First exposure; cannot explain without notes
  2. Understand while reading; shaky from memory
  3. Can derive the core rule; miss code notes or edge cases
  4. Can teach it cleanly and spot inspection traps
  5. Automatic recall under exam or jobsite pressure
