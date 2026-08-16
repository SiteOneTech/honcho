# ADRs - Honcho JWT Expiry Authentication Correctness

Project: `honcho-jwt-expiry-auth`
Owner: Jean García / SitioUno
Created: 2026-08-16T01:02:59Z
Validated: partial - contract tests added and executed
Reviewed: pending independent security-reviewer gate
Status: G1 contract accepted for implementation handoff; production implementation pending

## ADR-001 - JWT `exp` claim uses standard NumericDate

Status: accepted

Decision: All Honcho JWTs that carry an expiration MUST encode the public JWT `exp` claim as a standard numeric JWT NumericDate: an integer Unix timestamp in seconds.

Rationale: RFC-compatible JWT libraries, including PyJWT, validate `exp` as a NumericDate. Encoding `exp` as an ISO-8601 string causes standards-compliant validation to reject otherwise valid expiring tokens before Honcho can apply its scoped-auth checks.

Consequences:

- `create_jwt(...)` must convert any internal datetime/ISO expiry representation to numeric seconds before signing.
- `verify_jwt(...)` must accept numeric `exp` values from external signers and must not attempt to parse numeric values as ISO strings.
- Expired numeric JWTs must be rejected as authentication failures.
- Tests must assert the raw encoded payload uses an integer `exp`, not a string.

## ADR-002 - Retain ISO-compatible internal representation at Honcho boundaries

Status: accepted

Decision: Honcho may retain the existing ISO-compatible internal representation (`JWTParams.exp` as an ISO UTC string) for Python/API/CLI compatibility, but that representation is internal only. The JWT boundary must normalize:

- internal ISO string or datetime-like expiry -> public numeric `exp` claim when encoding;
- public numeric `exp` claim -> internal ISO UTC string when returning `JWTParams` from verification.

Rationale: Existing code paths (`src/routers/keys.py`, `scripts/generate_jwt.py`) already build ISO UTC strings with `format_datetime_utc(...)`. Preserving that internal shape limits migration blast radius while making the wire token standards-compliant.

Consequences:

- Existing call sites can continue passing ISO strings during the implementation increment.
- Verification returns a stable ISO UTC value (`YYYY-MM-DDTHH:MM:SSZ`) in `JWTParams.exp` for internal consumers if `exp` is present.
- Invalid/non-numeric public `exp` values should fail closed through JWT/auth validation.

## ADR-003 - Scoped authorization remains workspace-only for workspace tokens

Status: accepted

Decision: Expiring workspace-scoped JWTs must preserve the existing scoped-auth semantics: a token with `{w: "ws-a", exp: <future NumericDate>}` can access workspace `ws-a` and narrower resources inside `ws-a`, but it must not access `ws-b`.

Rationale: Expiry correctness must not widen authentication. The existing narrowest-scope authorization contract in `src/security.py` remains authoritative; expiry validation is an additional gate before scope authorization succeeds.

Consequences:

- Valid expiring workspace token tests must assert `w == "ws-a"`, no peer/session scope is inferred, and cross-workspace access is rejected.
- Production implementation must preserve the current workspace/peer/session checks and only change expiry normalization/validation.

## ADR-004 - Non-expiring legacy scoped tokens remain compatible

Status: accepted

Decision: Existing scoped JWTs with no `exp` claim remain valid according to their scope. This compatibility is retained for current deployments and manually provisioned tokens.

Rationale: The project corrects expiring JWT behavior; it is not a forced token rotation or immediate expiration policy migration. Breaking all legacy scoped keys would require a separate production/security rollout and Jean approval.

Consequences:

- Non-expiring workspace tokens must continue to verify and authorize the correct workspace.
- No production service restart, deploy, or secret rotation is authorized by this G1 increment.
- Future hardening can introduce mandatory expiry as a separate decision/gate if Jean approves.

## ADR-005 - G1 increment is spec/test only, no runtime side effects

Status: accepted

Decision: This increment creates ADR/docs and RED contract tests. It does not deploy, rotate `AUTH_JWT_SECRET`, restart Honcho services, or alter runtime credentials.

Rationale: The assigned task is a planning/specification increment with test-first evidence. Runtime changes belong to a later implementation increment after independent review.

Consequences:

- The expected current test state includes RED failures that identify the production gap.
- Reviewers should evaluate whether the tests and ADRs describe the correct contract, not whether production is already fixed in this branch.
