# GitHub Setup Checklist

The template content is filled in. These GitHub settings remain. Delete this file, and its links in `README.md` and `CLAUDE.md`, when they are done.

- [ ] **Default branch:** the workflows run on `main`, so push the first commit there.
- [ ] **Code owners:** `.github/CODEOWNERS` names `@Plumbing-lab`. GitHub accepts only users and teams, so replace it with one of those.
- [ ] **Branch protection:** merge once so the `branch-guard` check registers, then run `.github/scripts/apply-branch-protection.sh` (preview with `--dry-run`). See [.github/BRANCH_PROTECTION.md](.github/BRANCH_PROTECTION.md).
- [ ] **GitHub Pages:** Settings → Pages → Source: **GitHub Actions**. The `deploy-pages.yml` workflow publishes `dist/` on every push to `main`.
- [ ] **Private vulnerability reporting:** Settings → Code security → enable it, so the link in `SECURITY.md` works.
- [ ] **Labels** used by the issue forms and Dependabot: `bug`, `calculation`, `documentation`, `enhancement`, `dependencies`, `javascript`, `ci`.

  ```bash
  for l in calculation dependencies javascript ci; do gh label create "$l" 2>/dev/null || true; done
  ```
- [ ] **Local pre-push guard:** `git config core.hooksPath .githooks`
- [ ] **Social preview image** (optional): Settings → General → Social preview.
