# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Slope Machine is a three.js lesson on drain slope, part of the Plumbing Lab series:
- **Interactive page:** a Vite single-page app (`index.html` → `src/main.js`).
- **Knowledge layer:** Markdown reference docs at the root, plus a standalone Obsidian vault in `vault/` (open `vault/` itself in Obsidian).

`TEMPLATE_SETUP.md` lists GitHub settings that still have to be applied. Delete it once they are.

## Commands

```bash
npm install
npm run dev        # Vite dev server (port 5173)
npm run build      # production bundle -> dist/
npm run preview    # serve dist/ (port 4173)
npm test           # node --test tests/*.test.js
node --test --test-name-pattern="Golden vector" tests/engine.test.js   # single test
node --check src/engine/engine.js   # CI runs node --check on every .js in src/, tests/, scripts/
```

No linter is configured. Tests use the built-in `node:test` + `node:assert/strict`, with no test framework dependency.

## Architecture

```
src/main.js              calls initApp()
src/app/controller.js    DOM wiring only; exposes window.SlopeEngine
src/app/urlConfig.js     URL query-string codec, validated against Engine.LIMITS
src/engine/engine.js     pure, DOM-free math and code checks (the module tests import)
src/scene/scene.js       three.js view, loaded on demand so the page works without WebGL
```

Data flow: controller updates `target.state` → `Engine.solveAll()` → panel. The scene reads `target` every frame, eases toward it, and draws `Engine.profile()`. Keep all calculations in the engine.

Heights are inches, length is feet, and `FT` in `scene.js` compresses length 8 times. The page text states that ratio, so change both together.

Engine conventions:
- Validate inputs at the boundary and throw `RangeError` rather than computing nonsense.
- Rule checks return their code citation as data; `messages[]` entries carry `code`, `level`, `message`, `citation`.
- Every module gets at least one golden-vector test from a hand-checked worked example.

DOM IDs in `index.html` must stay in sync with `controller.js`.

## CI and repo rules

- `.github/workflows/ci.yml`: Node 20/22 syntax check + tests, Vite build, docs check (core docs must be non-empty; **relative Markdown links must resolve**, so broken links fail CI), and a secret-file audit. `deploy-pages.yml` publishes `dist/` to GitHub Pages on pushes to `main`.
- `main` is protected (PR + code-owner review, linear history). Work on `feature/**` branches; `.githooks/pre-push` (enable with `git config core.hooksPath .githooks`) blocks direct pushes to `main`.
- `branch-guard.yml` fails PR commits whose subject starts with `wip`/`fixup!`/`squash!` and warns on subjects > 72 chars.
- `CONTRIBUTING.md`: atomic commits (stage specific files, not `git add -A`), imperative subject ≤ 72 chars + one-line body, never amend/force-push shared branches, update `CHANGELOG.md` under `[Unreleased]`, cite exact code sections and add new references to `SOURCES.md`, use tags from `TAGS.md`, preserve safety disclaimers.
