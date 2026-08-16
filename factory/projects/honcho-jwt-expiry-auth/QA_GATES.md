# QA Gates - Honcho JWT Expiry Authentication Correctness

Project: `honcho-jwt-expiry-auth`
Owner: Jean García / SitioUno
Created: 2026-08-16T01:02:59Z
Validated: partial - targeted pytest evidence captured
Reviewed: pending independent security-reviewer gate
Status: RED by design for new expiry contract; legacy compatibility GREEN

## Scope

This QA gate covers only task `honcho-jwt-expiry-auth-g1-specify-and-test-expiring-scoped-jwt-`.

The increment must prove the desired JWT expiry contract with tests and must not deploy or rotate secrets.

## Required Test Coverage

| Contract | Test | Expected current status |
|---|---|---|
| `create_jwt` encodes public JWT `exp` as numeric NumericDate | `tests/test_security.py::TestVerifyJWTExpiry::test_create_jwt_encodes_exp_as_numeric_date` | RED until production encoding normalizes ISO -> numeric |
| Valid expiring workspace JWT is accepted and returns ISO-compatible internal `JWTParams.exp` | `tests/test_security.py::TestVerifyJWTExpiry::test_accepts_valid_expiring_workspace_token` | RED until verification normalizes numeric -> ISO internally |
| Expired numeric workspace JWT is rejected | `tests/test_security.py::TestVerifyJWTExpiry::test_expired_workspace_token_rejected` | GREEN now |
| Expiring workspace JWT cannot cross workspace scope | `tests/test_security.py::TestVerifyJWTExpiry::test_expiring_workspace_token_denies_cross_workspace` | RED now because numeric exp parsing fails before scope check; should become GREEN after implementation |
| Existing non-expiring scoped workspace token remains valid | `tests/test_security.py::TestVerifyJWTExpiry::test_legacy_non_expiring_workspace_token_still_valid` | GREEN now |

## Commands and Evidence

### Baseline before new expiry tests

Command:

`/home/jean/Projects/honcho/.venv/bin/python -m pytest tests/test_security.py::TestVerifyJWTShape tests/test_security.py::TestAuthWorkspaceScope -q`

Result:

`8 passed, 16 warnings in 22.81s`

Note: warning from stale test DB sweep because local Postgres was not running; tests still passed.

### New expiry contract tests after this increment

Command:

`/home/jean/Projects/honcho/.venv/bin/python -m pytest tests/test_security.py::TestVerifyJWTExpiry -q`

Result:

`3 failed, 2 passed, 10 warnings in 21.70s`

Observed RED failures:

1. `test_create_jwt_encodes_exp_as_numeric_date` sees payload `exp` as `'2100-01-01T00:00:00Z'` instead of `4102444800`.
2. `test_accepts_valid_expiring_workspace_token` raises `ValueError: Invalid ISO 8601 datetime format: Invalid isoformat string: '4102444800'` because `verify_jwt` parses numeric `exp` as ISO text.
3. `test_expiring_workspace_token_denies_cross_workspace` raises the same numeric-exp parsing `ValueError` before reaching scoped authorization.

Observed GREEN checks:

1. Expired numeric workspace token is rejected.
2. Existing non-expiring workspace-scoped token remains valid.

## QA Gate Decision

Gate status for this increment: PASS for spec/test creation; HOLD for production readiness.

Reason: This is a G1 RED-test increment. The RED failures are the expected handoff evidence for the later production implementation. No production deployment is authorized from this branch.
