# Contributing Guidelines

Thank you for helping improve `slope-machine-lab`. Because this repository is used by apprentices, tradespeople, and students, **technical accuracy, safety, and clean Git history** are non-negotiable.

---

## 1. Git & Commit Discipline

1. **One logical concern per commit:** stage only the files for the current step (`git add <file>`). Never blindly run `git add -A`.
2. **Commit message format:** an imperative one-line subject (≤ 72 chars), a blank line, and a one-line body explaining *what* changed and *why*:
   ```text
   Add voltage drop formula and worked example

   Document the single-phase 2·K·I·L/CM formula with a 120 V, 100 ft example.
   ```
3. **No history rewriting on shared branches:** never `--amend` published commits and never force-push `main`.
4. **Zero secrets in Git:** never commit `.env` files, API tokens, SSH keys, or credentials.

---

## 2. Technical Accuracy Standards

- **Verify every formula** and worked example before opening a pull request.
- **Cite standards explicitly:** exact code article/table/section, and add new references to `SOURCES.md`.
- **State units and rounding rules** wherever the code specifies them.
- **Use canonical tags** from `TAGS.md` rather than inventing duplicates.

---

## 3. Pull Request Checklist

- [ ] Changes are split into clean, atomic commits.
- [ ] Formulas, Markdown tables, and Mermaid diagrams render cleanly.
- [ ] Worked numerical examples have been independently checked.
- [ ] New engine logic has a golden-vector test (`npm test` passes).
- [ ] Safety disclaimers are preserved wherever hazardous work is discussed.
- [ ] `CHANGELOG.md` is updated under `[Unreleased]` for notable changes.
