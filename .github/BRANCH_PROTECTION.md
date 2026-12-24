# Branch Protection Policy (`main`)

This repository protects its default branch (`main`) with a GitHub **Repository Ruleset**, code ownership enforcement, a pull request guard workflow, and an optional local `pre-push` hook.

---

## Files Included

| File | Purpose |
| :--- | :--- |
| `.github/CODEOWNERS` | Assigns the owner as required reviewer for repository files. |
| `.github/rulesets/main-protection.json` | Declarative GitHub Ruleset targeting `~DEFAULT_BRANCH` (`main`). |
| `.github/workflows/branch-guard.yml` | GitHub Actions required status check (`branch-guard`) validating secret hygiene, protection configs, and commit discipline. |
| `.github/PULL_REQUEST_TEMPLATE.md` | Pull request checklist aligned with `CONTRIBUTING.md`. |
| `.github/scripts/apply-branch-protection.sh` | Idempotent `gh api` script to create or update the GitHub Ruleset. |
| `.githooks/pre-push` | Optional local Git hook that blocks direct pushes or deletions on `main`. |

---

## Rules Enforced on `main`

- **Block branch deletion** (`deletion`).
- **Block force-pushes / history rewrites** (`non_fast_forward`).
- **Require linear history** (`required_linear_history`).
- **Require pull requests** with:
  - At least **1 approving review** (`required_approving_review_count: 1`).
  - **Code Owner review** required (`require_code_owner_review: true`).
  - **Dismiss stale approvals** on new commits (`dismiss_stale_reviews_on_push: true`).
  - **All review threads resolved** before merge (`required_review_thread_resolution: true`).
- **Require up-to-date status checks** (`strict_required_status_checks_policy: true`):
  - `branch-guard` (GitHub Actions, `integration_id: 15368`).
- **Solo-maintainer bypass (`pull_request` mode):** Repository Admins (`actor_id: 5`) remain blocked from direct pushes and force-pushes to `main`, but can merge their own pull requests without being locked out of self-approval.

---

## How to Apply on GitHub

### Option A — GitHub CLI (Recommended)

Preview the payload first:

```bash
.github/scripts/apply-branch-protection.sh --dry-run
```

Apply to the current repository (or pass `--repo owner/name`):

```bash
.github/scripts/apply-branch-protection.sh
```

> **Note:** Merge `.github/workflows/branch-guard.yml` into `main` first (or run it once on a PR) so the `branch-guard` status check registers cleanly.

### Option B — GitHub Web UI Import

1. Open **Settings → Rules → Rulesets** on GitHub.
2. Select **New ruleset → Import a ruleset**.
3. Upload `.github/rulesets/main-protection.json` and save.

---

## Optional Local `pre-push` Guard

To prevent accidental direct pushes to `main` from your local terminal:

```bash
git config core.hooksPath .githooks
```
