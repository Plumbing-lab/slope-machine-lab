# Security Policy

## Supported Versions

Only the latest release and the live app on GitHub Pages get security fixes.

| Version | Supported |
| :--- | :--- |
| Latest release | Yes |
| Live app (`main` on GitHub Pages) | Yes |
| Older versions | No |

## Reporting a Vulnerability

**Don't open a public issue for a security problem.**

Report it privately through GitHub:

1. Go to the repository's **Security** tab.
2. Select **Report a vulnerability**.
3. Describe the problem, how to reproduce it, and what an attacker could do with it.

Direct link: <https://github.com/Plumbing-lab/slope-machine-lab/security/advisories/new>

This is a one-person project, so response times are best effort. The aim is to:

- acknowledge the report within 7 days
- give a first assessment within 14 days
- credit you in the advisory and `CHANGELOG.md` when the fix ships, unless you'd rather stay anonymous

## Scope

The web app is a static, client-side page. It has no backend, accounts, or stored user data. In scope:

- Cross-site scripting or HTML injection through calculator inputs or URL parameters
- Vulnerable dependencies shipped in the production bundle
- GitHub Actions workflows that could leak tokens or let untrusted code run with write access
- Secrets committed to the repository
- Tampered release archives, or checksums in `SHA256SUMS.txt` that don't match

Out of scope:

- Vulnerabilities in GitHub, GitHub Pages, or your browser itself
- Dev-only dependencies that never reach the production bundle, unless they can be exploited through CI
- Missing security headers that GitHub Pages doesn't let the project set

## Wrong calculations are not security reports

A wrong result, formula, or code citation is a correctness problem, so report it in public. Use the **Calculation or code error** issue form so others can see and check it.

> **Safety:** this project is for education and reference only. Don't rely on it for live work or final design. Always verify against the adopted code edition, local Authority Having Jurisdiction (AHJ) amendments, and manufacturer data.

## How the Project Stays Secure

- Dependabot checks npm packages and GitHub Actions every week.
- The `Security & Code Quality` workflow runs `npm audit` (high severity and above) and CodeQL analysis.
- CI runs a secret-file audit on every pull request.
- `main` is protected: changes go through pull requests with required checks.
