# Practice release review

Fetched both origin/main revisions before editing. Practice b5e7c051f4a860fbfcee34c6e917c6c7c0c55a72 and Portal 0442387ed4829a413eaf6f31f9ca3671b2d6a3ae match the brief. Portal was inspected via git show because its checkout was behind. No Portal changes are required. The login next parameter, redirect_from_auth and authenticated /api/v1/auth/me preserve the existing contract.

## Initial gaps

The maths journal, two learning stores and game results wrote durable guest data. Online consent uploaded the whole browser. The API replaced a device snapshot and returned counts. No per-activity confirmation, account history or authoritative XP validation existed. The home page filtered different sources separately. Question sessions were fixed at twelve. The LMS remains the only authentication authority. Practice scores do not feed a formal gradebook.

## Release decision

The owner authorized release to main after local verification. The existing Practice CI/CD workflow publishes the client after checks pass. Check the matching Actions run and compare its commit with the live /healthz response to confirm the release. The LMS identity in integration tests was simulated by request. Live login and cross-device use with real LMS credentials remain unverified.

Before the client push, the Practice PostgreSQL backup was restored into an isolated PostgreSQL 18.7 container. The migration ran twice there and both records tests passed. The live database had no learner records to backfill. The live migration committed, row security was confirmed on all four tables and only the records API container was recreated. The prior image, source files and database dump were retained on the VPS. Unauthenticated requests to both API versions returned 401.

## Authentication

```mermaid
sequenceDiagram
  participant P as Practice tab
  participant L as LMS
  participant R as Records on LMS host
  participant D as Practice PostgreSQL
  P->>R: Credentialed GET with tab nonce
  R->>L: Validate LH_access through internal auth/me
  alt Missing or expired identity
    R-->>P: 401, continue as guest
    P->>L: Optional login with fixed practice-return
    L-->>P: Return to progress
  else Signed in
    R->>D: Read with transaction-local owner
    R-->>P: Private history, revision and tab binding
    P->>P: Choose one result or enable future saves
    P->>R: Recheck identity then PUT with binding and revision
    R->>L: Validate current LMS identity
    R->>D: Check binding, lock profile and apply changes
    R-->>P: Updated history or conflict
  end
```

A session check on focus, reconnect and a visible one-minute timer handles changes outside Practice. The portal owns login and logout. A separate tab must opt in to automatic saving. Pausing in Practice clears recovery and does not log the learner out of Studytomy. Server enforcement uses exact Origin and Host, credentialed CORS, session validation and account-bound writes. Browser code never reads the access cookie.

## Data flow

```mermaid
flowchart LR
  Content[Curriculum and authored library] --> Index[Search and discovery pages]
  Index --> Activity[Practice, games and checks]
  Activity --> Tab[Memory and short tab recovery]
  Tab -->|Explicit result or enabled saves| Projection[Allowlisted fields]
  Legacy[Older local history] -->|Separate consent| Projection
  Projection --> API[Records API v2]
  Key[Generated daily key] --> API
  API --> DB[(Dedicated PostgreSQL)]
  DB --> History[Owner history and unique rewards]
  DB --> Summary[In-memory DuckDB summary]
  History --> Dashboard[Private dashboard]
  Summary --> API
```

Guest recovery expires after 30 minutes of inactivity and uses a separate key from signed-in recovery. Expiry is evaluated on access. Browser storage denial falls back to memory for practice. A guest result offer expires in 30 minutes. A maths or assessment offer selects the current session. A daily save sends five option IDs. Daily choices remain in PostgreSQL for replay checks and are excluded from returned history. The client projects no typed answers, drafts or question text. A server reader can see educational outcomes and activity IDs. Treat the database and its backups as private.

## Feature status and evidence

| Capability                          | Status                | Evidence and scope                                                                                                                                                                                                                                                                                                |
| ----------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public home and navigation          | Implemented           | Playground, PlayNav, the original course at /curriculum, responsive hero and original SVG character. Navigation tests cover keyboard and narrow layouts.                                                                                                                                                          |
| Unified discovery                   | Implemented           | lib/discover.ts indexes 48 maths lessons, 39 library lessons, 18 games and 21 assessments. Eight filters, query links, spelling tolerance, autocomplete and incremental display. Some difficulty values are defaults and duration is unavailable for some content.                                                |
| Unlimited guest access              | Implemented           | PracticeLab and lib/practice/session.ts support repeated batches, quick, standard and mixed options plus the existing modes. Daily and games can be replayed. Expiry and storage denial have tests.                                                                                                               |
| Question feedback and games         | Implemented           | Existing generators, manipulatives, hints, worked solutions, lesson checks and 18 game journeys. Session scores restart between batches.                                                                                                                                                                          |
| Completion and voluntary conversion | Partially Implemented | Completion and daily results offer selective saving. Practice uses a local allowlist for return links. Cancellation, every assessment return and equivalent conversion from each game remain unverified.                                                                                                          |
| LMS integration                     | Implemented           | Existing login and practice-return with credentialed records calls. records/test_records.py checks unauthenticated requests, origin, account mismatch and stale writes.                                                                                                                                           |
| Real LMS session lifecycle          | Unverified            | No real login, logout, expiry or revocation was attempted under the local-only instruction.                                                                                                                                                                                                                       |
| Authenticated saves and history     | Implemented           | records/app.py, history.py and 002_history.sql. Isolated browser test verified a maths attempt without its typed input, daily XP, a second device, another account and deletion.                                                                                                                                  |
| Full session restoration            | Partially Implemented | Library checks, game summaries and seeded maths continuation are available. Raw drafts, exact per-block media offsets, prior in-session totals and full assessment reconstruction are incomplete across devices.                                                                                                  |
| Rewards and achievements            | Partially Implemented | Server checks UTC daily choices against the generated key. Unique question and set awards prevent duplication. Session XP, badges, streaks and eight levels use lib/progress. Other outcomes are client reports and cannot mint permanent XP. A repeated question or rotated set can earn zero new online points. |
| Dashboard                           | Partially Implemented | LearnerHome provides accuracy, assistance, objectives, daily awards, bookmarks, history, game bests and recent activity. The chart counts records, not time spent. History is capped at 12,000 rows. Additional longitudinal subject analytics are incomplete.                                                    |
| Mistakes and suggestions            | Partially Implemented | Regenerated maths review, check history, subject and topic filters, missed skill, unfinished activity and seven-day revision rules. No replay of typed responses. Recommendations do not cover every requested signal.                                                                                            |
| Older progress                      | Partially Implemented | Separate consent and read-only snapshot for older browser imports. Full migration of every legacy variant has not been exercised.                                                                                                                                                                                 |
| Maths backup controls               | Partially Implemented | RecordSettings uses the existing JSON validator, export, import and reset helpers after online saving is enabled. The isolated browser exported and reimported a maths backup. Reset and legacy variants still need UI checks.                                                                                    |
| SEO and discovery                   | Implemented           | Server-rendered discovery pages, sitemap, canonical tags, private page exclusions and llms files. Public-discovery crawled every published sitemap URL.                                                                                                                                                           |
| Responsive UI and accessibility     | Partially Implemented | Chrome widths 320 to 1440, axe fixtures, design checks and homepage Lighthouse. Physical touch devices and manual screen-reader review remain outstanding.                                                                                                                                                        |
| Operations                          | Implemented           | Backup, isolated restore, PostgreSQL 18.7 migration and records API update verified. The workflow checks the published site revision.                                                                                                                                                                             |

## Local verification

- Frozen Bun install, curriculum generation and checks, learning checks, 204 unit tests, typecheck, lint and both production builds passed. Default format:check reported 309 Windows line-ending differences. Running the same command with --end-of-line auto passed. No unrelated mass rewrite.
- Playwright used installed Chrome on Windows. The first full run had 59 passes, 17 fixture skips and five failures. Targeted reruns covered each failed case, including all 147 objective controls, search, navigation and the sitemap. Fixture runs passed all 16 viewer tests and all seven navigation tests. The eight design tests passed. The three new playground journeys passed twice consecutively after the daily controls were gated on hydration. Results combine runs.
- Two records integration tests passed with a disposable PostgreSQL 19 instance on loopback and the service Python dependencies. Production Compose specified PostgreSQL 18 at the time of that test. For the browser check build Hostinger, run hostinger.mjs on local port 3000 and set TEST_PYTHON, PRACTICE_DB_HOST=127.0.0.1, PRACTICE_PASSWORD_FILE, PGPORT and PLAYWRIGHT_CHANNEL=chrome. Run node tests/isolated.mjs only with an initialized disposable database. Playwright intercepts external requests and sends records calls through the Flask test client using generated identities. This verifies data flow without real cookies or a real cross-origin network exchange.
- Headless Chrome against local Hostinger on loopback, Lighthouse mobile lab settings, homepage only. Performance 100, accessibility 100, SEO 100, LCP 1.5 seconds, CLS 0.028. Cache lifetimes, render blocking and unused CSS remain opportunities. Warm 390 × 844 Chrome tests measured input to two animation frames for five queries at 26–34 ms and four daily transitions at 33–38 ms. Field INP and real-user performance remain unverified.

### Screenshots

[Desktop home](evidence/home.png) · [Search](evidence/search.png) · [Feedback](evidence/feedback.png) · [Mobile home](evidence/mobile-home.png) · [Mobile daily](evidence/mobile-daily.png) · [Mobile progress](evidence/mobile-progress.png)

## Release checklist

1. Verify a non-production LMS session including voluntary login, cancellation, account switch, expiry, logout and revoked access. Exercise blocked cookies, denied storage and offline recovery.
2. Test concurrent edits and interruption during the 1.4-second save delay. Revision checks catch conflicts but no durable offline queue or field-level multi-device merge exists. Recheck legacy imports, restore and deletion with realistic data sizes.
3. Back up a staging copy, rehearse restoration and run records/002_history.sql as owner. Confirm row policies, history backfill and rollback on PostgreSQL 19. The migration is transactional and retains existing records. Compose init scripts only run on empty volumes.
4. Release the compatible records service before the client, keeping the daily key and content in sync. Check v1 and v2 clients, monitor 400, 401, 409 and 5xx rates and verify idempotent rewards. Retain the previous client and service images for rollback. Do not drop history tables during a client rollback.
5. Run a clean Linux CI check and the entire browser suite together. Review partial features, accessibility on real devices and field metrics. Obtain release authorization before pushing main.
