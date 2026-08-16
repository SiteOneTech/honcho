# Documentation Index - Honcho JWT Expiry Authentication Correctness

Project: `honcho-jwt-expiry-auth`
Owner: Jean García / SitioUno
Created: 2026-08-16T01:02:59Z
Status: Increment G1 spec/test pack seeded; full G1 documentary readiness remains pending
Validated: partial - targeted JWT expiry tests executed
Reviewed: pending independent security-reviewer gate

## Source of Truth

1. Agent Core Postgres `factory.*` tables.
2. This project-local Markdown pack under `factory/projects/honcho-jwt-expiry-auth/` in `SiteOneTech/honcho`.
3. Assigned git branch/worktree: `factory/honcho-jwt-expiry-auth/inc-010-g1-specify-and-test-expiring-sco` at `/home/jean/Projects/.worktrees/honcho-jwt-expiry-auth/inc-010-g1-specify-and-test-expiring-sco`.
4. Notion is only a human report/projection and is not canonical for this increment.

## Increment Scope

Task: `honcho-jwt-expiry-auth-g1-specify-and-test-expiring-scoped-jwt-`

This increment specifies and tests the expiring scoped JWT contract only. It intentionally does not deploy, rotate secrets, or change production service/runtime state.

## Documents in This Increment

| Document | Purpose | Status |
|---|---|---|
| `DOCUMENTATION_INDEX.md` | Entry point and doc status for this increment | present / validated by file creation / review pending |
| `ADRS.md` | JWT `exp` claim format, internal compatibility, and legacy token decision | present / validated by targeted tests / review pending |
| `QA_GATES.md` | RED/GREEN test evidence and expected current status | present / validated by targeted pytest runs / review pending |
| `SECURITY_GATES.md` | Security invariants for scoped JWT expiry | present / validated by targeted tests / review pending |

## Required G1 Docs Snapshot

The Factory canonical G1 pack still includes additional required documents. They are not all created by this narrowly scoped increment.

| Document | Status in this branch |
|---|---|
| `FACTORY_INTAKE.md` | pending / outside this increment |
| `REQUIREMENTS_ANALYSIS.md` | pending / outside this increment |
| `PATTERN_ANALYSIS.md` | pending / outside this increment |
| `ASSUMPTIONS_AND_OPEN_QUESTIONS.md` | pending / outside this increment |
| `PRD.md` | pending / outside this increment |
| `ADRS.md` | present in this increment |
| `METHODOLOGY_PLAN.md` | pending / outside this increment |
| `TECHNICAL_BLUEPRINT.md` | pending / outside this increment |
| `SPRINT_PLAN.md` | pending / outside this increment |
| `TASK_GRAPH.md` | pending / outside this increment |
| `TRACKER.md` | pending / outside this increment |
| `DOCUMENTATION_INDEX.md` | present in this increment |
| `QA_GATES.md` | present in this increment |
| `SECURITY_GATES.md` | present in this increment |

## Worker Entry Instructions

Before continuing this project, workers and reviewers should read:

1. `factory/projects/honcho-jwt-expiry-auth/DOCUMENTATION_INDEX.md`
2. `factory/projects/honcho-jwt-expiry-auth/ADRS.md`
3. `factory/projects/honcho-jwt-expiry-auth/QA_GATES.md`
4. `factory/projects/honcho-jwt-expiry-auth/SECURITY_GATES.md`
5. `tests/test_security.py` (`TestVerifyJWTExpiry`)
6. `src/security.py`
7. `src/routers/keys.py`
8. `scripts/generate_jwt.py`

## Current Evidence Summary

- Baseline scoped-auth tests before adding expiry contract tests: `/home/jean/Projects/honcho/.venv/bin/python -m pytest tests/test_security.py::TestVerifyJWTShape tests/test_security.py::TestAuthWorkspaceScope -q` -> `8 passed, 16 warnings in 22.81s`.
- New expiry contract tests after this increment: `/home/jean/Projects/honcho/.venv/bin/python -m pytest tests/test_security.py::TestVerifyJWTExpiry -q` -> `3 failed, 2 passed, 10 warnings in 21.70s`.
- RED failures are expected for this G1 increment because production JWT expiry normalization has not been implemented yet.
