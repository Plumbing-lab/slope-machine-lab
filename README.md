# Slope Machine

[![CI](https://github.com/Plumbing-lab/slope-machine-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/Plumbing-lab/slope-machine-lab/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/Plumbing-lab/slope-machine-lab/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/Plumbing-lab/slope-machine-lab/actions/workflows/deploy-pages.yml)
[![Live app](https://img.shields.io/badge/live%20app-GitHub%20Pages-2ea44f?logo=github)](https://Plumbing-lab.github.io/slope-machine-lab/)
![Node](https://img.shields.io/badge/node-20%20%7C%2022-339933?logo=node.js&logoColor=white)
![Vite](https://img.shields.io/badge/built%20with-Vite-646CFF?logo=vite&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> Tilt a drain to grade, read the total drop, then add a belly and watch water stand where it should not.

**Live app:** [Plumbing-lab.github.io/slope-machine-lab](https://Plumbing-lab.github.io/slope-machine-lab/)

> **Setting up the GitHub repository?** See [TEMPLATE_SETUP.md](TEMPLATE_SETUP.md).

---

## Overview

An interactive three.js lesson for plumbing apprentices. A drain is cut in half lengthwise so the water inside is visible. Students set pipe size, length and slope, add a belly, turn the water off and see what stays behind. A practice question checks the drop calculation. The Markdown files hold the code reference and the reasoning, and `vault/` is for study notes.

The lesson runs offline once built, because three.js is bundled.

### Learning Objectives

- Calculate total drop from pipe length and slope.
- State the minimum slope for a given pipe size and cite the section.
- Explain why a belly holds water even when the total drop is correct.

---

## Core Formulas

| Quantity | Formula | Notes |
| :--- | :--- | :--- |
| Total drop (in) | length (ft) × slope (in per ft) | 30 ft × 1/4 = 7 1/2 in |
| Grade (%) | slope ÷ 12 × 100 | 1/4 in per ft is about 2 % |
| Belly that starts to hold water (in) | slope × belly length (ft) ÷ π | For the smooth sag this lesson draws. 1/4 in per ft over 10 ft gives about 0.8 in |
| Flow speed (ft/s) | Manning equation, n = 0.013 | Estimate for a half-full pipe |

---

## Quick Start

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # golden-vector unit tests
npm run build   # production bundle in dist/
```

---

## Repository Map

| Document | Purpose |
| :--- | :--- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System structure, calculation engine boundaries, and data flow |
| [DESIGN.md](DESIGN.md) | Instructional design, visual conventions, and UX specification |
| [GLOSSARY_OF_TERMS.md](GLOSSARY_OF_TERMS.md) | Authoritative definitions for this topic |
| [CODE_REFERENCE.md](CODE_REFERENCE.md) | Field reference for the code articles and standards this topic uses |
| [SOURCES.md](SOURCES.md) | Standards, textbooks, and references |
| [META-DATA.md](META-DATA.md) | Repository taxonomy, curriculum metadata, and versioning |
| [TAGS.md](TAGS.md) | Controlled tag registry for notes and Obsidian graphs |
| [MILESTONES.md](MILESTONES.md) | Development and curriculum roadmap |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Contribution workflow, verification rules, and commit discipline |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community standards and safety disclaimer |
| [SECURITY.md](SECURITY.md) | Supported versions and private vulnerability reporting |
| [CHANGELOG.md](CHANGELOG.md) | Chronological release log |
| [vault/00_HOME.md](vault/00_HOME.md) | Standalone Obsidian learning vault (open `vault/` directly in Obsidian) |

---

## Safety Notice

All formulas, code summaries, and example calculations in this repository are for **educational and reference purposes only**. Always verify work against the adopted code edition, local Authority Having Jurisdiction (AHJ) amendments, and manufacturer documentation.

---

## License

The code is released under the [MIT License](LICENSE). The license does not replace the [Safety Notice](#safety-notice).
