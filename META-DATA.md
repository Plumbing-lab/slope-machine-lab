---
title: "Slope Machine"
repo: "Plumbing-lab/slope-machine-lab"
domain: "Plumbing"
subdomains: ["Drain, waste and vent"]
standards: ["2025 CPC 708.1"]
audience: ["Plumbing apprentices"]
difficulty_tiers:
  - "Tier 1: Fundamentals"
  - "Tier 2: Systems & Configurations"
  - "Tier 3: Code & Compliance"
  - "Tier 4: Troubleshooting & Diagnostics"
version: "0.1.0"
status: "active-development"
---

# Repository Metadata

Machine- and human-readable metadata for indexing `slope-machine-lab` across Markdown knowledge bases, Obsidian vaults, and documentation pipelines.

## Identity & Scope

| Field | Value |
| :--- | :--- |
| **Canonical Name** | `slope-machine-lab` |
| **Primary Purpose** | Teach drain slope, total drop and why bellies hold water |
| **Primary Units** | Feet, inches, inches per foot |

## Curriculum Matrix

| Track | Core Artifacts | Verification Criterion |
| :--- | :--- | :--- |
| **Foundations** | `README.md`, `GLOSSARY_OF_TERMS.md` | Student calculates a drop within 1/16 in |
| **Code Compliance** | `CODE_REFERENCE.md`, `SOURCES.md` | Student states the minimum slope for 3 in and 4 in pipe |
| **Software Specification** | `ARCHITECTURE.md`, `MILESTONES.md` | Deterministic engine with golden-vector tests |

## Maintenance & Versioning Policy

- Follows **Semantic Versioning** (`MAJOR.MINOR.PATCH`) recorded in `CHANGELOG.md`.
- Every change must stay accurate against the standards cited in `SOURCES.md`.
- Git history keeps atomic, single-concern commits with clear subject and body lines.
