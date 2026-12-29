# Studytomy Portal learner plans

Local implementation against Studytomy commit `4162edf8d`, with LearnHouse baseline `144c843b`. The policy is off by default. It uses existing organisation configuration, user groups and AI credit reservations. No database migration or payment provider is required.

| Plan | Monthly price | Courses | AI credits per month | Playgrounds | Virtual Labs |
| --- | ---: | --- | ---: | --- | --- |
| Free | LKR 0 | Browse the catalogue and course descriptions | 0 | No | No |
| Pro | LKR 7,000 | Lessons and quizzes | 1,000 | Yes | No |
| Pro Plus | LKR 12,000 | Lessons and quizzes | 3,000 | Yes | Approved labs with a separate grant |

## Set up a school

1. Under **Users → User Groups**, create two dedicated groups, one for Pro and one for Pro Plus. Keep them separate from course, chapter and invite-code audiences. Do not attach the groups to courses. Doing that would hide those courses from the catalogue.
2. Assign existing paid learners to the correct groups before enabling the policy. All other learners, including existing learners, will be on Free. Organisation administrators and active authors retain access to the courses they manage. Other staff roles do not automatically confer a paid learner plan.
3. In **Organisation → Learner plans** (`/dash/org/settings/learner-plans`), select the two groups. Enter a public HTTPS pricing or checkout page for both plans. The page receives no automatic learner identifiers. Leave the field blank to show administrator contact instructions.
4. Enable the requirement and save. Verify with separate test accounts. A free member should see course previews and receive a denial for direct activity and enrolment requests. Verify a Pro account can study and a Pro Plus account can access an approved lab with an existing grant.
5. Confirm payment separately. Assign or remove group membership after payment, cancellation or expiry. Group membership does not expire automatically. A learner in both groups receives Pro Plus. Deleting either group removes its grant. The checkout link alone cannot change a plan.

## Boundaries and operations

- The policy restricts private published courses. Public courses stay public. It never publishes drafts, grants access to out-of-scope courses or unlocks unpublished PDFs. Managed releases, lab approvals, AI safeguards, permissions and organisation limits still apply.
- AI usage follows each operation’s existing credit cost. Usage is shared across plan changes in the same month. The calendar month starts at midnight in Sri Lanka. Unused credits do not roll over. An unavailable credit store blocks new learner AI reservations. Redis persistence matters because loss of the monthly key resets usage.
- To roll back, switch off the policy and save. That restores the prior organisation access rules without deleting user groups, progress or usage. Verify private-course visibility and access before rolling back the application.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
