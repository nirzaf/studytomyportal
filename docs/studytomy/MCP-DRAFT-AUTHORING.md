# Studytomy MCP draft authoring

For local testing, set `LEARNHOUSE_STUDYTOMY_MCP_DRAFTS_ENABLED=true` before starting the FastAPI app. The default omits these tools. The existing `LEARNHOUSE_MCP_ENABLED` server control and organisation MCP setting must also allow the connection. Use the existing authenticated streamable HTTP endpoint at `/mcp` with a member OAuth connection issued for that endpoint and organisation. Use the existing OAuth write grant (`mcp:write` with `mcp:read`) and a member role with native course-create permission for direct course creation. Keep testing on loopback with synthetic data.

1. Call `studytomy_create_draft_course` with `{"request_id":"dceea250-1ada-4e20-9b73-f0c9c61901bc","title":"Fractions practice"}`. Complete the MCP human approval prompt or approval link. The result contains the course UUID and the starter Lessons chapter UUID.
2. Call `studytomy_create_draft_lesson` with a new UUID in `request_id`, the returned values in `course_uuid` and `chapter_uuid`, a `title`, and optional plain `text`. Approve this write separately. The result also contains the native activity UUID.
3. For an uncertain response, repeat the same input with the same request ID. The ledger scopes receipts to the organisation, actor, and operation and retains them for 30 days. A changed payload with the same key conflicts during that period. Current permissions still apply.

Teachers and administrators can create drafts where their organisation membership and native course-create rights permit it. Lesson creation also requires active creator ownership of the private, unpublished Studytomy-managed course and a chapter linked to that course. API-token and read-only connections cannot use the creation tools. Lesson text is capped at 12,000 characters and 100 lines. Markup and URLs are stored as literal text. The course enters the existing Studytomy review and publication process. Per-call MCP approval authorises a draft write only.

The database transaction records resource IDs, actor, organisation, and event type alongside the draft and retry receipt. The draft title and lesson text are omitted from the MCP audit payload. Use synthetic content in local testing and keep the feature disabled for real-user use pending applicable approval and acceptance.

The transport checks OAuth token and connection revocation on every request. After revocation succeeds, a subsequent request with the revoked token returns HTTP 401. Legacy API tokens keep their separate short-lived authentication cache and cannot use the draft creation tools.

With `LEARNHOUSE_STUDYTOMY_GROUNDED_DRAFTS_ENABLED=true` as well, `studytomy_preview_grounded_lesson` and `studytomy_preview_grounded_quiz` accept `course_uuid`, `lesson_uuid`, `source_uuids`, and `topic`. Use source UUIDs from the [lesson-scoped PDF upload](GROUNDED-RETRIEVAL-EVALUATION.md#draft-source-intake). A preview needs an approved OAuth write call and native course update permission. The shared service verifies the exact lesson and source scope and returns a teacher-review preview with checked citations. Preview calls can spend AI credits, so a new preview is a new generation. These tools create no lesson or assignment and do not publish.

To save an educator-edited preview, call `studytomy_save_grounded_lesson_draft` with `course_uuid`, `lesson_uuid`, `expected_current_version`, `title`, and `blocks` carrying the edited text and each exact source citation. Call `studytomy_save_grounded_quiz_draft` with `course_uuid`, `lesson_uuid`, `request_id`, an existing unpublished `assignment_uuid`, `title`, and edited `questions` with their citations. Both writes require a separate MCP approval and recheck the current course, lesson, native permission, source revision, and page quote at save time. Lesson saves use the expected native activity version; quiz saves replay with the same request ID and exact payload. They use the existing lesson update and assignment-task creation services, keep content unpublished, and store version-bound citation evidence. The lesson and quiz evidence tables reject database-level updates and deletes. Source-version metadata, original bytes, and extracted pages cannot be changed in place; revocation is one way. The source-version trigger does not guard raw SQL deletes; native course/account retention checks still block application deletion, and no source-purge endpoint is implemented. Keep real-user source intake disabled until the applicable retention policy and purge path are approved. Neither tool publishes or approves content.
For grounded lesson saves, include a UUID in `request_id` and reuse it with the exact same payload after an uncertain response. A retry through either MCP or HTTP returns the original saved lesson version if the actor, target and source citations are still authorised. Reusing the ID with changed input returns a conflict. Existing clients that omit the field continue to rely on the expected lesson version.

## Upload a video to an existing lesson

The hosted `/mcp` server exposes `upload_lesson_video` in the `content` toolset. The existing server and organisation MCP controls apply. This tool is independent of the draft-authoring flags. Connect through member OAuth with write access and permission to update the activity and its parent course. The native `/blocks` router excludes API tokens, and this tool enforces the same rule. The normal MCP approval flow applies to each upload. For a video on your own computer, [select a file in the browser](MCP-TOOLS.md#hosted-video-from-your-computer) and use its staged `file` ID and `sha256`. The example below uses a public URL.

1. Use `get_course` to locate the lesson and `get_activity_content` to read its `version`. Check the lesson and its publication status. A change to an already published lesson may be visible to students immediately.
2. Calculate the original file's SHA-256, for example with `Get-FileHash -Algorithm SHA256` in PowerShell. Convert the result to lowercase. Supply a direct, public HTTPS file URL for an MP4 or WebM up to 200 MiB. Every redirect must also use HTTPS on port 443. Credentials, query strings and fragments are rejected. Keep secrets out of the path.
3. Invoke `upload_lesson_video` with the reviewed values. The following example uses synthetic identifiers and a placeholder digest.

```json
{
  "course_uuid": "course_617fc44f-2e73-45d8-b53f-538fb116be36",
  "activity_uuid": "activity_5d3812e0-1147-4e4a-99be-031c5010c11d",
  "expected_version": 2,
  "url": "https://media.example.org/fractions.mp4",
  "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "size": "medium"
}
```

The player size can be `small`, `medium` (default) or `large`. The tool fills a single empty video block. On a page without a video block it inserts the player immediately after an opening callout or at the start. Existing videos, ambiguous slots, digest mismatches and stale versions stop the edit. Course visibility and publication settings are unchanged.

Verify the returned block ID, `version_after` and playback at the activity link. For a timeout or a concurrent change, read the page again before retrying. The native block upload and lesson save commit separately. If the upload completed and the save failed, reconcile the reported block ID before another upload. For a saved edit, inspect the current version before using the returned `undo` action. Restoring a version reverts the page content and leaves the stored file in place.

## Upload and reuse Library files

The hosted `library` toolset includes two approved write operations. Both use the connected organisation and preserve existing lesson publication settings.

1. Call `upload_library_file` with `name`, `kind`, `sha256`, optional `public` (default `false`) and exactly one source. Use the [staged file ID](MCP-TOOLS.md#upload-from-any-computer) in `file` or a direct public HTTPS address in `url`. Supported kinds are `image` (15 MiB), `audio` (30 MiB), `pdf` (50 MiB) and `video` (200 MiB). This creates reusable media at the Library root. It requires media and root folder creation rights. API tokens also need media read and folder update rights. Set `public` to `true` only for files approved for anonymous access. If placement is uncertain, check `list_media` before retrying because the native service commits file creation and placement separately.
2. Call `attach_library_file` with `media_uuid` from `media.uuid` or `list_media`, plus `course_uuid`, `activity_uuid` and `expected_version` from the reviewed lesson. The tool appends one reusable reference to a dynamic page. It checks lesson editing rights and folder-aware file access. A public course requires a publicly readable file. Managed courses use the release workflow. Duplicate references and stale versions are refused.

Use `place_in_library` for folder changes. Check access again after moving a file because a private parent folder can restrict downloads. Restoring a lesson version leaves the reusable file in the Library.

## Compatibility

These Studytomy extensions at the inspected revision `b930e957762d31194c6bb43b451796bb9eb8a681` build on the LearnHouse Community Edition baseline `144c843b4a7910a3340b73e17f0f576afec4cb87`. They reuse the guarded media fetcher, native file storage and versioned activity updates. [Hosted MCP video tests](../../apps/api/src/tests/services/test_mcp_video_upload.py) and [Library tests](../../apps/api/src/tests/services/test_mcp_library_files.py) exercise the permission checks, file verification and concurrent edit handling with local fixtures.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
