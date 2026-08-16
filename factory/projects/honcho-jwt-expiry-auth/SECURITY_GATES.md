# Security Gates - Honcho JWT Expiry Authentication Correctness

Project: `honcho-jwt-expiry-auth`
Owner: Jean García / SitioUno
Created: 2026-08-16T01:02:59Z
Validated: partial - scoped JWT expiry tests executed
Reviewed: pending independent security-reviewer gate
Status: security contract specified; production implementation pending

## Security Objective

Correct expiring scoped JWT behavior without weakening workspace/peer/session authorization, without leaking credentials, and without rotating or deploying production secrets in this G1 increment.

## Required Security Invariants

1. Public JWT `exp` claim is standards-compliant NumericDate when present.
2. Numeric `exp` from external signers is accepted only when not expired.
3. Expired JWTs are rejected before authorization succeeds.
4. Workspace-scoped token `{w: "ws-a", exp: <future>}` authorizes only `ws-a` and resources inside `ws-a`; it never authorizes `ws-b`.
5. Peer/session tokens still require their parent workspace.
6. Non-expiring legacy scoped tokens remain valid until a separate human-approved rotation/migration decision.
7. Tests and docs must not include real JWT secrets, runtime tokens, Authorization headers, or production credentials.
8. No service restart, deploy, `AUTH_JWT_SECRET` rotation, or credential change is allowed in this increment.

## Threats and Mitigations

| Threat | Mitigation in this increment |
|---|---|
| ISO-string `exp` makes standards-compliant JWT validation reject valid expiring tokens | ADR requires NumericDate and RED test asserts encoded payload type |
| Numeric `exp` from external tokens crashes verification or bypasses intended expiry logic | RED test asserts valid future numeric expiry verifies and returns internal ISO representation |
| Expiry fix widens workspace scope | RED test asserts expiring `ws-a` token cannot access `ws-b`; existing scoped-auth tests remain baseline |
| Forced compatibility break for deployed non-expiring scoped tokens | ADR explicitly preserves no-`exp` legacy compatibility and test asserts it |
| Secret leakage during testing | Tests use synthetic `test-secret`; docs contain no real tokens or secrets |
| Unauthorized production change | No deployment, service restart, or secret rotation performed or authorized |

## Reviewer Checklist

- [ ] Confirm `tests/test_security.py::TestVerifyJWTExpiry` covers NumericDate encoding/verification, expiry rejection, cross-workspace denial, and non-expiring compatibility.
- [ ] Confirm ADR does not authorize runtime deployment or secret rotation.
- [ ] Confirm later implementation only changes expiry normalization/validation and does not weaken narrowest-scope authorization.
- [ ] Confirm no raw production token or secret appears in docs/tests.

## Current Security Gate Decision

Security gate status for this increment: PASS for contract specification and RED-test handoff; HOLD for production readiness until the later implementation makes the RED tests green and receives independent security review.
