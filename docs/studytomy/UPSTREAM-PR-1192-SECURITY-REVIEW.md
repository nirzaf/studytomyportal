# Bounded security review: LearnHouse PR #1192

> Historical evidence. See the [implementation dashboard](12-project-status/README.md) for the current review and remaining acceptance checks.

## Follow-up on 2026-11-20

Re-inspected at `ef6b730d`. Two of the four candidates are now present in this fork's source, so the 18 November table's "current source evidence" column is superseded for those rows; the dated sections below it remain the record of what was reviewed at the time.

| Finding | State at `ef6b730d` | Evidence |
|---|---|---|
| 1192-01 Outbound address pinning | **Adopted for the preview and webhook paths; the domain probe gap remains.** `pinned_transport()` now constructs both clients, so the address is validated at connect time instead of only after the response. The verified-domain TLS check still opens a socket on the hostname and lets it resolve again | `apps/api/src/services/utils/ssrf_guard.py:186`, `services/utils/link_preview.py:86`, `services/webhooks/dispatch.py:105`, `services/orgs/custom_domains.py:730` |
| 1192-02 Media input format restriction | **Adopted.** A shared single-file demuxer allowlist is applied through `-format_whitelist` to every FFmpeg/FFprobe input, alongside the existing `-protocol_whitelist` | `apps/api/src/services/utils/video_processing.py:26-41` |
| 1192-03 Internal-key configuration | **Unchanged.** Collaboration still rejects shipped example placeholders on its own; the API board dependency accepts any non-empty configured `COLLAB_INTERNAL_KEY`, and the CSRF exemption compares against configured values without a placeholder blocklist | `apps/collab/src/index.ts:68,83`, `apps/api/src/routers/boards/boards.py:41-49`, `apps/api/src/security/csrf.py:245-256` |
| 1192-04 Inbox-proof state | **Unchanged.** Self-hosted signup still sets `email_verified` and its timestamp at creation | `apps/api/src/services/users/users.py:224-229` |

The adoption left stale test doubles behind, and they are the reason the security suite is red in the [2026-11-20 sweep](LOCAL-VERIFICATION.md#documentation-refresh-verification-sweep-20-november-2026): five `TestLinkPreviewResponseCap` cases pass their own `transport=` into a client that now receives `transport=pinned_transport()` (`TypeError: multiple values for keyword argument 'transport'`), and five `test_logout_revocation_credentials.py` cases patch `src.routers.auth.revoke_user_sessions_before`, which moved to `apps/api/src/security/auth.py:289` behind a lazy import. Neither is evidence that the protection regressed; both are open test work, and the pinned-transport regression cases the 18 November review asked for still have not been written.

No provider, deployment, secret rotation or production data change followed from this review. Adoption of the two remaining candidates still requires the approval the project rules specify.

## Follow-up on 2026-11-18

The four candidate areas remain applicable at Studytomy `ef7e4f49fc759df955dae028a33f5faf36226c93`, inspected on clean `main`. The [upstream PR](https://github.com/learnhouse/learnhouse/pull/1192) is merged into LearnHouse `dev` at `839f3b45d17cf51f145a80bf93b9217926383654`. That commit is absent from the local object database. The assessment below compares current source behaviour with the upstream change.

| Finding | Priority | Current source evidence | Decision |
|---|---|---|---|
| 1192-01. Outbound address pinning | P1 | [Link previews](../../apps/api/src/services/utils/link_preview.py#L107) and [webhook dispatch](../../apps/api/src/services/webhooks/dispatch.py#L331) check peers after issuing requests. The [domain TLS check](../../apps/api/src/services/orgs/custom_domains.py#L730) still connects by hostname. The lockfile resolves httpx 0.28.1 and httpcore 1.0.9. | Selectively adapt connection-time address validation after approval. Transport compatibility remains unverified. |
| 1192-02. Media input format restriction | P2 | The shared [FFmpeg input options](../../apps/api/src/services/utils/video_processing.py#L27) restrict protocols. A separate single-file input format allowlist was not found there. | Selectively adapt with supported-container regression coverage after approval. |
| 1192-03. Internal-key configuration | P1 | The [board key check](../../apps/api/src/routers/boards/boards.py#L43) and [CSRF key exemption](../../apps/api/src/security/csrf.py#L248) consume environment values. [Collaboration startup](../../apps/collab/src/index.ts#L96) rejects known examples independently. | Align the API and collaboration rules after approval. Existing JWT and service credentials require separate operational decisions. |
| 1192-04. Inbox-proof state | P1 | [Self-hosted signup](../../apps/api/src/services/users/users.py#L222) still sets verification status and timestamp. The [Google claim guard](../../apps/api/src/services/auth/utils.py#L250) checks account verification status and the admin-generated password case. | Review exact account-claim compatibility across Google, magic link and password reset before selectively adapting. Enterprise session implications remain unverified. |

Source inspection only. Adoption remains approval pending. The existing upstream baseline is `144c843b`. The detailed 16 November review follows.

**Review date:** 2026-11-16
**Scope:** Read-only comparison of the merged PR against the current Studytomy worktree.
**Studytomy branch / inspected HEAD:** `main`, `225537be11029c320e257102e41be94536c52aca` (matches `origin/main`; worktree is dirty).
**Adopted LearnHouse baseline:** `144c843b`.
**Upstream candidate:** PR [#1192](https://github.com/learnhouse/learnhouse/pull/1192), merged into `dev` on 2026-11-15 as `839f3b45d17cf51f145a80bf93b9217926383654`; reviewed head `cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4`. The official PR and merge commit were rechecked on 2026-11-16.

## Candidate comparison

| Area / candidate commits | Security benefit and Studytomy relevance | Current worktree and compatibility / data concerns | Option, verification and decision |
|---|---|---|---|
| Outbound request pinning (`b3176c5`) | Prevents DNS rebinding from sending user-triggered previews, webhook payloads or domain checks to an unapproved internal address. Webhooks can carry learner-related event metadata, so validation must happen before the request body is sent. | Current paths validate DNS, then use ordinary `httpx`/hostname connections and only check the peer after response headers; custom-domain SSL re-resolves the hostname. No schema change. The PR mutates private `httpx`/`httpcore` transport internals; this fork pins `httpx==0.28.1`, but resolved `httpcore` compatibility is unverified. | **P1 — selectively adapt, approval pending.** Add DNS-rebinding and redirect tests for all three paths, assert webhook bytes are not sent before pinning, and version-lock the transport test. Stage in isolated local/staging tests; revert code if compatibility fails. |
| Media demuxer allowlist (`41b6273`) | Stops a playlist or concat script disguised as uploaded/imported media from reading other files into generated output. Relevant to learner and educator uploads/imports. | Current protocol allowlist includes `file,pipe` and has no demuxer allowlist; the input args are shared with HLS/probe consumers. No schema or learner-data export; the main compatibility risk is rejecting an input format used by an existing media path. | **P2 — selectively adapt, approval pending.** Test supported single-file formats and HLS/concat attempts to read a local sentinel file; retain output-writer behaviour. Revert if supported media paths regress. |
| Example-secret handling (`25617a8`) | Prevents publicly documented internal-key examples from authenticating board service calls or bypassing CSRF checks. This directly protects internal service boundaries. | Current API boards and CSRF paths accept any configured non-empty value; collab rejects only three known placeholders, so validation is inconsistent. No data migration. Preserve the separate JWT-secret warning behaviour because key rotation can invalidate sessions and stored encrypted values. | **P1 — selectively adapt, approval pending.** Verify each published placeholder is rejected by the API, collab and CSRF exemption path, while real configured keys still work. Do not rotate or print secrets. |
| Inbox proof / account claiming (`ca5be9b`, `cc3d4a0`) | Prevents a person who pre-registered another person's email from keeping an unproven password or identity-provider link after the mailbox owner proves control. Relevant to learner/guardian account safety. | OSS signup marks email verified without proving inbox control; current Google and reset guards mainly rely on `email_verified`. The PR reuses `email_verified_at`; no migration is shown. Compatibility concerns include old account timestamps, password reset and magic-link paths, session invalidation, and the Community/Enterprise SSO hook boundary. | **P1 — selectively adapt, approval pending.** Test signup→Google, signup→magic link, signup→reset-code, existing verified accounts, and session revocation when credentials are removed. Roll out only after identity-flow and account-recovery review; revert code if existing-account behaviour breaks. |

PR #1192 also changes FFmpeg input handling, docs and related security tests. Its PR page reports the API test suite, Ruff and collab typecheck passing; those checks were not rerun against this fork. The PR is a candidate for selective adaptation, not an adopted upstream baseline.

The custom organisation-script host restriction is already present in this checkout (`apps/web/lib/orgScripts.ts`, used by the organisation layout and footer), so it is not identified as duplicate work.

## Evidence and review notes

### Outbound SSRF protection

The current local guard validates DNS results and checks the actual peer after an `httpx` request. However, `link_preview.py` and `webhooks/dispatch.py` construct ordinary `httpx.AsyncClient` instances without a pinned transport. The webhook POST is initiated before `assert_connected_peer_allowed` runs. A DNS change between the initial check and socket resolution can therefore send a request to an address that was not approved before the after-the-fact check rejects the response. The verified-domain SSL check in `orgs/custom_domains.py` has the same time-of-check/time-of-use gap: it validates the name, then opens a TLS socket using the hostname and lets the socket resolve it again. The PR's `connect_validated` path connects to a guarded IP for this probe, while `pinned_transport` does the equivalent for `httpx`; peer validation remains a backstop. This is the strongest direct security gap in the reviewed changes.

PR source: [SSRF guard at reviewed head](https://raw.githubusercontent.com/learnhouse/learnhouse/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4/apps/api/src/services/utils/ssrf_guard.py), [custom-domain SSL probe](https://raw.githubusercontent.com/learnhouse/learnhouse/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4/apps/api/src/services/orgs/custom_domains.py). Local seams: `apps/api/src/services/utils/ssrf_guard.py`, `apps/api/src/services/utils/link_preview.py`, `apps/api/src/services/webhooks/dispatch.py`, and `apps/api/src/services/orgs/custom_domains.py`.

### Media demuxer restriction

The current protocol whitelist permits local-file and pipe protocols, while there is no demuxer allowlist. PR #1192 adds a single-file media format allowlist and applies it to the shared FFmpeg/FFprobe input arguments. This is relevant to user-supplied uploads and imports. Adapt the behaviour only with regression cases for supported containers, HLS/concat inputs, and generated output formats so existing media workflows remain intact.

PR source: [video processing at reviewed head](https://raw.githubusercontent.com/learnhouse/learnhouse/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4/apps/api/src/services/utils/video_processing.py). Local seam: `apps/api/src/services/utils/video_processing.py` and its consumers in `apps/api/src/services/utils/hls_transcode.py`.

### Service-key placeholders and JWT secret handling

The local boards dependency compares the request header with `os.getenv("COLLAB_INTERNAL_KEY", "")` directly. Empty/unset values are rejected, but a published non-empty example value would be accepted at the API boundary. The CSRF middleware also accepts non-empty configured values for its internal-header exemption without filtering examples. The collab process rejects three older examples, but the API and collab sides do not share one validation rule. PR #1192 adds a shared-secret filter in API config, uses it for the boards route and CSRF exemptions, and aligns collab placeholder handling. The reviewed PR intentionally warns rather than refuses for the example JWT secret because the key also protects stored encrypted values; that warning is not evidence that a real deployed secret is safe. Do not print, rotate or otherwise modify any configured secret during this review.

PR sources: [API config](https://raw.githubusercontent.com/learnhouse/learnhouse/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4/apps/api/config/config.py), [CSRF middleware](https://raw.githubusercontent.com/learnhouse/learnhouse/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4/apps/api/src/security/csrf.py), [collab startup validation](https://raw.githubusercontent.com/learnhouse/learnhouse/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4/apps/collab/src/index.ts). Local seams: `apps/api/src/routers/boards/boards.py`, `apps/api/src/security/csrf.py`, `apps/collab/src/index.ts`.

### Self-hosted inbox proof

In OSS mode, the local user-creation path marks email signups verified without an email proof round trip. The current Google pre-hijack guard removes a password only when `email_verified` is false (or the account has the special admin-created password condition). An attacker who pre-creates a self-hosted account for another person's address can therefore leave a password that the later mailbox owner does not displace through the existing checks. The local reset path drops SSO links only when `email_verified` is false; SSO itself is an Enterprise hook and is not enabled by the Community Edition target. PR #1192 uses the existing `email_verified_at` field as a proof marker for self-hosted signups, and applies one account-claim helper to Google, magic-link and reset-code proof. No new schema is shown in the PR file list, but compatibility with old application code and all auth entry points must be verified before adoption.

PR sources: [account claim helper](https://raw.githubusercontent.com/learnhouse/learnhouse/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4/apps/api/src/services/auth/utils.py), [inbox-proof marker](https://raw.githubusercontent.com/learnhouse/learnhouse/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4/apps/api/src/services/users/users.py), [password reset](https://raw.githubusercontent.com/learnhouse/learnhouse/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4/apps/api/src/services/users/password_reset.py). Local seams: `apps/api/src/services/users/users.py`, `apps/api/src/services/auth/utils.py`, `apps/api/src/services/users/password_reset.py`, `apps/api/src/security/auth.py`.

### Follow-up gap inside the PR

The PR's account-claim helper revokes existing sessions only when it removes an untrusted password, while it removes unverified SSO links for any untrusted account. If an untrusted SSO link has already minted a session that remains valid independently of that link, that session may survive link removal until token expiry. This is a **potential, unverified** gap: verify the Enterprise hook and session semantics and add a targeted test before treating it as a confirmed vulnerability or changing the implementation.

The collab validator also places `replace-with-at-least-32-random-characters` in a warn-only set used for both `LEARNHOUSE_AUTH_JWT_SECRET_KEY` and `COLLAB_INTERNAL_KEY`. API `shared_secret_from_env` rejects this value when used as a service key, but the collab process still starts with it. This is fail-closed for the API call path but can leave a broken collaboration service, and the same value remains unsafe as a JWT secret. Keep the JWT warning behaviour separate from strict service-key rejection in any adaptation; this is a **configuration-consistency follow-up**, not evidence of an API authentication bypass in the reviewed PR.

## Compatibility, verification and adoption

- The PR's pinned transport reaches into private `httpx`/`httpcore` attributes (`transport._pool` and `_network_backend`). It fails closed when the expected pool shape changes, but requires a version-locked compatibility test on the fork's actual dependency set. The current API pins `httpx==0.28.1`; compatibility with the resolved `httpcore` version is not established by this review. The GitHub PR page reports 26 checks passed at merge; that is upstream evidence only, not verification against this fork.
- The reviewed changes do not require an independent service or database. The inbox-proof behaviour reuses an existing user field, but needs PostgreSQL-backed auth regression coverage and rollback compatibility analysis.
- Suggested focused checks before any implementation approval: DNS rebinding cannot connect to a private peer for link previews, webhooks or the custom-domain SSL probe, and webhook data is not sent before pin validation; redirect-by-redirect link-preview validation; media playlist/concat cannot read arbitrary local files while supported upload formats remain functional; each published internal-key placeholder is rejected by both API and collab, including the CSRF exemption path; self-hosted email-signup accounts lose unproven credentials on each supported inbox-proof route; and existing sessions are revoked when untrusted auth methods are removed.
- **Implementation option:** selectively adapt the four changes in the table after reviewing the exact diff against this fork. Do not merge or cherry-pick the five-commit PR wholesale. No code from PR #1192 was adopted in this review.
- **Rollout / rollback:** first validate in an isolated staging environment with synthetic accounts and test media. These appear to be application/configuration changes rather than schema changes; confirm that against the exact diff before implementation. Roll back application code if checks fail. Inventory deployments using published example secrets without exposing values; never force key rotation because of this review.
- **Decision:** `DEFER` adoption pending explicit Stage B approval of the precise files and scope. **Priority:** P1 for SSRF, internal-key validation and inbox proof; P2 for media demuxer restriction. **Owner:** designated Studytomy decision-maker not identified. **Approval:** `APPROVAL PENDING`.

## References

- [PR #1192 overview and merge status](https://github.com/learnhouse/learnhouse/pull/1192)
- [PR #1192 changed files and commits](https://github.com/learnhouse/learnhouse/pull/1192/files)
- [Reviewed PR head commit](https://github.com/learnhouse/learnhouse/commit/cc3d4a03abd1a2e67322fef0f9c78c0e70012dd4)
- Studytomy baseline: `docs/studytomy/BASELINE.md`.
