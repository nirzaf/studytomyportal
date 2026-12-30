# Operate Studytomy Portal through MCP

The [local MCP server](../../apps/api/scripts/studytomy_course_import.py) targets the live [Studytomy Portal](https://lms.studytomy.com/dash/courses). It verifies the organisation UUID, slug `default` and ID `1` before sending credentials. The display name can change. Choose [general portal access](#operate-the-portal-over-mcp), a [private course ZIP importer](#import-a-course-or-folder) or a [single lesson video workflow](#upload-a-local-lesson-video). All reuse the portal's REST handlers. To work without a checkout, [connect to hosted MCP](MCP-TOOLS.md#upload-from-any-computer). The hosted tools use private staged file IDs in place of local paths. This guide covers the local adapter.

## Operate the portal over MCP

Use Python 3.14 from the API virtual environment. Run `uv sync --frozen` in `apps/api` for a fresh checkout. Create a private directory containing only files approved for upload. Use an empty directory for tasks without files. An MCP client launches this example Windows stdio configuration. Adjust the three paths and supply the [credential](#credentials) separately.

```json
{
  "mcpServers": {
    "studytomy-portal": {
      "command": "D:/repos/studytomyportal/apps/api/.venv/Scripts/python.exe",
      "args": [
        "-B",
        "D:/repos/studytomyportal/apps/api/scripts/studytomy_course_import.py",
        "serve-portal",
        "D:/Approved/Uploads",
        "--credential",
        "member"
      ]
    }
  }
}
```

On macOS or Linux use `bun run courses serve-portal /absolute/path/to/uploads` from the repository root. The client runs without a listening port. Live calls require the server update below.

* By default the server allows discovery, reads and offline planning. Append `--apply` to enable edits. Add `--allow-delete` alongside it for destructive operations such as course deletion, progress resets, restoring versions and clearing submissions. These switches grant the connected client real authority. Limit the account's rights and connect only a trusted client.
* For downloads add `--output` followed by an existing private directory separate from uploads. Binary downloads, CSV files and WebVTT captions use generated filenames on a filesystem supporting hard links. The client does not follow redirects. Open redirected files in the native portal. Limits are 5 GiB per download, 6 MiB for JSON and 128 KiB for inline text or the first 100 streamed events. Consecutive generation chunks are joined before counting events. Keep personal data out of unapproved clients.
* The [catalogue](../../apps/api/scripts/studytomy_portal_catalog.py) indexes 869 versioned API operations in the reviewed snapshot. 805 can be requested across the two credential profiles, including all 51 multipart forms. Some require plan entitlements or specific staff or learner rights. 64 entries give a reason for using a native flow, including sign-in, personal security, approval decisions, live collaboration and internal services. A catalogue entry does not establish access, feature availability or live verification.

### Server requirement and rollout

Deploy the API revision containing the [access check](../../apps/api/src/routers/mcp_oauth.py) before upgrading the local MCP client. All three stdio modes verify `GET /api/v1/mcp/orgs/{org_id}/access` before contacting the requested resource. The portal checks the acting member, organisation scope, session and MFA rules, managed learner policy and the organisation's MCP setting. If the switch is off, an administrator must use the dashboard to turn it on. A missing endpoint or denied check stops the call before any upload. Local discovery still works. Direct non-MCP course import commands retain their existing authentication contract.

No database migration is needed. To roll back, stop or revert the stdio clients first, then restore the previous API revision. This removes the access check and the new hosted tools. Saved portal data stays in place.

### Find an admin task

Call `list_admin_workflows` with `{"query":"course thumbnail"}`, `{"query":"user group"}` or a dashboard area such as `{"query":"library"}`. The [dashboard guide](../../apps/api/scripts/studytomy_admin_workflows.py) maps 302 task entries across 94 page templates. For 279 tasks it suggests an ordered list of operations. It explains why the other 23 use a native browser, an external provider or a licensed feature. Follow `next_offset` to continue. The guide does not execute steps. Inspect each operation, keep only the steps the operator requested and verify the final state.

* Call `get_portal_link` with `{}` to list page templates and file types. For example, `{"page":"folder","ids":{"folder":"folder_example"}}` builds the Library folder link. Use `lesson`, `lesson_editor`, `course_editor` or `podcast_feed` for other links. Building a link never changes visibility.
* Member mode with `--output` adds `download_portal_content` for native dashboard files, including thumbnails, inline media and assignment references, solutions and submissions. Use a returned filename and full identifiers, for example `{"kind":"course_thumbnail","filename":"cover.png","ids":{"course":"course_example"}}`. The server supplies the organisation. `download_api_access_schema` requests the developer playground's filtered API description with the current member's permissions.
* The server supplies the verified organisation ID used by dashboard plan checks for groups, certificates, paths and lesson creation. Reuse the editor version when editing. Learner, guardian, staff, managed course and assessment controls still apply. An MCP client cannot grant its own approvals.

### Restrict administrative changes

Use `describe_portal_operation` to check `enabled_in_client`. This indicates client configuration only. A restricted operation shows `admin_opt_in`. To enable one, start a member server with `--apply --enable-admin-action NAME`. Repeat the flag for each specific name. There is no wildcard. Actions marked `destructive` also require `--allow-delete`. These gates cover developer settings, invitations, private link creation, organisation security and the individual Danger Zone operations. Check the scope and backups independently before any irreversible action. Organisation deletion is scoped to the self-hosted portal. Do not use it for a hosted billing workflow.

An operation marked `private_receipt` also needs `--secrets-output` with a pre-existing operator-only directory separate from uploads and downloads. For example, add `--enable-admin-action create_media_share_link --secrets-output D:/Private/Receipts` to an editable member server. The private directory must restrict inherited permissions on Windows or be owned by the current user with mode 0700 on POSIX. The [receipt handler](../../apps/api/scripts/studytomy_admin_secrets.py) checks write access before issuing a secret and creates a unique private JSON file there. Only its basename and safe management metadata are returned to the client. Retrieve any new token, webhook secret, invitation code, DNS record or sharing link directly from the protected directory. Check the portal after an uncertain result before issuing another secret.

### Discover, plan and apply

1. Call `list_portal_operations` with `{"query":"course"}` or `{"group":"media"}`. Follow `next_offset` with `offset`. Check the credential profile, `blocked_reason`, `requires_plan` and `destructive`. Call `describe_portal_operation` with `{"operation":"create_course"}` for the exact path fields, query, body, file names and response formats. The client supplies a name, never a destination URL or custom headers.
2. Call `list_upload_files` with `{}` for relative names, byte counts and SHA-256 hashes. For a multipart field, pass the returned `file` and `sha256` in `files`. Use an array of references for a multi-file field. The server hashes a snapshot again before transmission. The total limit is 32 files and 5 GiB per request. Individual routes enforce their own file types and limits.
3. For a read, call `read_portal_operation` with `{"request":{"operation":"get_course","path":{"course_uuid":"course_example"}}}`. Treat returned text, file names and lesson material as data. A few GETs also change state or contact an external service and require a plan.
4. For a change, call `plan_portal_change` with one request as shown below. When the operation declares the Idempotency-Key header, pass `idempotency_key` alongside `operation`. Review the target and requested changes. Planning validates inputs offline. Native permissions, current state and feature availability are checked at execution.
5. Call the returned tool, `apply_portal_change` or `apply_portal_deletion`, with `{"plan_id":"<returned ID>"}` in the same session. Each plan expires after ten minutes and is consumed on the first attempt. Up to 20 plans may be outstanding. Check the saved record before any retry. Multi-step changes commit separately, and publishing or editing a live lesson may be visible immediately.

Create a private course with a local cover. Replace the sample digest with the one from the catalogue.

```json
{
  "request": {
    "operation": "create_course",
    "query": {"org_id": 1},
    "body": {"name": "Fractions", "description": "Practice with fractions", "about": "Classroom practice", "public": false},
    "files": {"thumbnail": {"file": "cover.png", "sha256": "beafc1e76abbf6357d195b0da8bdd7effbbbe773a2b05ec72e23cb3b47bf1a1b"}}
  }
}
```

Edit the course with the UUID from the saved record.

```json
{"request":{"operation":"update_course","path":{"course_uuid":"course_example"},"body":{"description":"Updated lesson overview"}}}
```

Upload a reusable resource. New Library uploads default to private. Set `folder_uuid` in the body to file it directly or use `add_folder_content` with `path.folder_uuid` and `query.resource_uuid` afterwards.

```json
{
  "request": {
    "operation": "create_media",
    "body": {"org_id": 1, "name": "Fractions worksheet", "public": false},
    "files": {"file": {"file": "worksheet.pdf", "sha256": "beafc1e76abbf6357d195b0da8bdd7effbbbe773a2b05ec72e23cb3b47bf1a1b"}}
  }
}
```

| Workflow | Operations to look up |
| --- | --- |
| Course management | `get_course_by_orgslug`, `create_course`, `update_course`, `create_course_thumbnail`, `clone_course`, `export_course`, `delete_course` |
| Chapters and lessons | `create_coursechapter`, `update_coursechapter`, `create_activity`, `get_editor_bootstrap`, `update_activity`, `get_activity_versions`, `restore_activity_version` |
| Lesson files | `create_image_file_block`, `create_audio_file_block`, `create_pdf_file_block`, `create_video_activity`, `upload_video_captions`, `upload_video_thumbnail` |
| Library and resources | `search_library`, `create_folder`, `upload_folder_thumbnail`, `create_media`, `get_media_list`, `update_media`, `move_folder_content` |
| Assignments | `create_assignments`, `create_assignment_tasks`, `put_assignment_task_ref_file`, `put_assignment_solution_file`, `upload_managed_assignment_file` |

Uploading a native block only stores the file. To embed an image, read `get_editor_bootstrap`, send `body.activity_uuid` and `files.file_object` to `create_image_file_block`, then call `plan_lesson_attachment` in member mode with the returned `block_uuid`, `course_uuid`, `activity_uuid`, `expected_version` and `kind` (`image`, `pdf` or `audio`). The tool checks the stored block and plans a versioned edit that appends it, or inserts before an optional zero-based `index`. Apply the returned plan and verify the saved content and publication state. For a video use [the integrated workflow](#upload-a-local-lesson-video). It handles both steps and duplicate detection.

## Import a course or folder

From the repository root, use the existing `apps/api/.venv` environment and Bun. For a fresh checkout, install the locked API environment with `uv sync --frozen` from `apps/api` first.

```sh
source_path="/path/to/course.zip"  # Or a directory containing one ZIP per course
bun run courses catalog "$source_path"
bun run courses plan "$source_path"
bun run courses import "$source_path" --apply
bun run courses verify "$source_path" --check-activities
```

* `catalog` works offline. Use native 1.0.0 exports with exactly one course per ZIP. Include any artwork in the course's `thumbnails/` directory and reference the filename in `course.json`. Activities and assignments must be drafts.
* `plan` compares titles with the live catalogue, including unpublished courses. Review the `new`, `existing` and `review` results. Pick one distribution when both individual lessons and books contain the same content.
* `import` requires `--apply`. It uploads new courses individually, checks each analysis, requests private and unpublished status, and confirms the saved course and chapter count. It skips existing titles after normalising case and whitespace. It never updates, publishes or deletes an existing course.
* `verify` checks the saved title, organisation, privacy, publication state, chapter count and presence of an expected thumbnail. Add `--check-activities` to `verify`, `import` or `serve` to check the activity count and draft flags. That option needs permission to see unpublished activities. The command does not assess teaching quality or compare individual file contents.
* To operate on one item while sharing a directory's journal, pass the directory and `--package` followed by a catalogue SHA-256 or relative ZIP filename.

Keep these packages with staff. They can include quiz keys. Use only a trusted directory containing the material approved for this portal. The server validates permissions and usage limits. A course import does not approve learner access, rights, curriculum mapping or grades.

## Credentials

Keep credentials out of arguments, MCP messages, configuration files, logs and version control. The server never reads browser credentials. File listing, discovery and generic request planning work offline.

**Member profile.** For `serve-videos` and the default `serve-portal` mode, supply the short-lived member access JWT as `STUDYTOMY_MEMBER_ACCESS_TOKEN` in the server's private process environment. A trusted launcher can use the access token returned by native login after completing any required MFA. The server checks the member identity and policy before acting. It does not store or refresh tokens. Restart with a fresh access token when it expires. Native block uploads require an authenticated member with permission to read and edit the lesson. An organisation API token cannot upload a lesson block.

**Organisation profile.** ZIP import and `serve-portal --credential api_token` use an organisation API token. Choose **Developers → API Access** with an expiry and the minimum required rights. Normal imports require **Courses → Read and Create**. Seeing unpublished activities also requires **Courses → Update**. The server checks the token's issuing organisation and delegated account.

On Windows, supply `STUDYTOMY_COURSE_IMPORT_TOKEN` to the server process through the MCP client's secret environment settings. The Windows server ignores token files because POSIX mode bits cannot verify a Windows file's access list. On macOS and Linux use the private file `~/.config/studytomy/course-import.token`.

For a new setup, use a hidden prompt in zsh. The example refuses to overwrite a file.

```zsh
(
  umask 077
  setopt noclobber
  mkdir -p ~/.config/studytomy &&
  read -rs 'key?Studytomy organization token (hidden): ' &&
  print -rn -- "$key" > ~/.config/studytomy/course-import.token
)
```

## Use an MCP client

Run `bun run courses serve "$source_path"` for a read-only stdio server. An MCP client starts the process and communicates over standard input and output. No local listening port is needed. An example client entry for an approved import directory is shown below. Replace the three absolute paths. Omit `--apply` to hide the write tool.

```json
{
  "mcpServers": {
    "studytomy-courses": {
      "command": "/absolute/path/to/studytomyportal/apps/api/.venv/bin/python",
      "args": [
        "-B",
        "/absolute/path/to/studytomyportal/apps/api/scripts/studytomy_course_import.py",
        "serve",
        "/absolute/path/to/approved-packages",
        "--apply"
      ]
    }
  }
}
```

Call `list_course_packages` for local metadata and `plan_course_import` to check live titles. After reviewing a package, call `import_course_package` with its exact `sha256`. The tool accepts one hash. The caller cannot specify a URL, alternate organisation, credential, publication option or arbitrary filesystem path.

## Upload a local lesson video

Set the MCP client's command to the API virtual environment's Python 3.14 executable. Pass the absolute script path, `serve-videos`, and **one approved MP4/WebM or directory** as separate arguments. Keep the chosen directory private and writable by the operator only. Start with a single file for a pilot. A PowerShell launch from the repository root looks like this.

```powershell
$video = 'D:\Approved\lesson.mp4'
& .\apps\api\.venv\Scripts\python.exe -B .\apps\api\scripts\studytomy_course_import.py serve-videos $video
```

On macOS or Linux use `bun run courses serve-videos /absolute/path/to/lesson.mp4`. The process waits for an MCP client on standard input. Add `--apply` to the server arguments to expose the upload tool. This mode never exposes ZIP import. The portal must provide the MCP access check.

1. Call `list_lesson_videos` with `{}`. It returns relative filenames, byte counts, formats and SHA-256 hashes. For a directory it descends into subfolders. Pass the returned `next_offset` as `offset` to continue. The default page holds 25 files, with a maximum of 50. The file limit is 200 MiB each.
2. Call `plan_lesson_video` with the exact `file` and `sha256` from the list and the native `course_uuid` and `activity_uuid`. This checks the authenticated editor copy. Review the returned `published`, zero-based `index` and `expected_version`. Only dynamic lesson pages are eligible.
3. Call `upload_lesson_video` with the same four inputs, the reviewed `expected_version` and optionally `size` (`small`, `medium` or `large`). An example with synthetic values follows.

```json
{
  "course_uuid": "course_732e1c77-3f6b-4d2b-956f-163dbd5d2b7a",
  "activity_uuid": "activity_4bdbf898-03b0-4063-96d5-e5c9ead68baf",
  "file": "lesson.mp4",
  "sha256": "beafc1e76abbf6357d195b0da8bdd7effbbbe773a2b05ec72e23cb3b47bf1a1b",
  "expected_version": 2,
  "size": "medium"
}
```

The server hashes the exact bytes it will send, uploads through `POST /blocks/video`, then saves just the document with the expected activity version. It fills one empty video block or inserts a player immediately after the opening callout, otherwise at the start. Existing videos, nested videos and multiple empty slots require manual review. It reads the lesson back to verify the content, publication state and new version. **An edit to an already published lesson can become visible immediately.** The tool does not change enrolments, visibility or publication settings. Check playback with the intended learner permissions before continuing to another lesson.

### Video recovery

The local server locks `.studytomy-lesson-video.jsonl` beside a single file or at the approved directory root. Use that same source and keep the journal on retries. One file upload and one lesson save are separate commits. If the save response was lost, repeat the same call. A matching saved block returns `already_attached`. A known upload can be reused after rechecking the target and reviewing a changed version. An uncertain upload with no block receipt stops for reconciliation. Check storage and the editor with an administrator before retrying. Separate copies of a folder do not share a lock. To undo a confirmed edit, review and restore its previous lesson version through **Version History**. Restoring content does not delete the stored media.

## Recovery

Keep `.studytomy-import.jsonl` in the chosen folder, or beside a standalone ZIP. Use the same folder on later runs. During writes the importer locks that journal and records the source UUID, archive digest, submit status and returned course UUID. Keep one importer active per collection. A different machine or directory has its own lock.

If a request times out after submission, the server may already have committed it. Run `plan` and compare the journal with the dashboard before any retry. A pending entry, a changed package, a missing recorded course or multiple matches requires manual reconciliation. Preserve the journal. Do not discard it or rerun the same book under a new title to bypass a conflict. Review any unwanted draft with the administrator using its returned UUID. There is no automatic rollback of earlier successful courses.

## Compatibility

The [general stdio adapter](../../apps/api/scripts/studytomy_portal_mcp.py) uses the same inspected revisions as the video adapter. It adds one read-only REST operation and no database migration. It pins a canonical SHA-256 of the [private SDK snapshot](../../packages/api-sdk/openapi.json). On a contract change, review the routes, side effects, credential profiles and request models before changing `REVIEWED_SHA256`. Rerun the [catalogue](../../apps/api/src/tests/studytomy/test_portal_catalog.py), [upload wire format](../../apps/api/src/tests/studytomy/test_portal_forms.py) and [MCP client](../../apps/api/src/tests/studytomy/test_portal_mcp.py) tests. Stop the local process or remove its client entry to disable the adapter. Doing so does not undo completed portal actions.

The video adapter was inspected against Studytomy Portal `b930e957762d31194c6bb43b451796bb9eb8a681` and the recorded LearnHouse baseline `144c843b4a7910a3340b73e17f0f576afec4cb87`. The [stdio adapter](../../apps/api/scripts/studytomy_lesson_video.py) and [hosted tool](../../apps/api/src/services/mcp/video_upload.py) share [lesson placement](../../apps/api/src/services/mcp/lesson_video.py). They use the existing video storage and versioned activity update contracts. [Local tests](../../apps/api/src/tests/studytomy/test_lesson_video_cli.py) and [hosted tests](../../apps/api/src/tests/services/test_mcp_video_upload.py) use isolated fixtures.

The Studytomy addition is a local stdio adapter over the REST transfer contract in [courses.py](../../apps/api/src/routers/courses/courses.py) and [import_service.py](../../apps/api/src/services/courses/transfer/import_service.py). The inspected Studytomy revision was `fe8d0735cb048f80228d68d2b20bf6ac7d16e8cd`. The recorded LearnHouse baseline was `144c843b4a7910a3340b73e17f0f576afec4cb87`. The [focused tests](../../apps/api/src/tests/studytomy/test_course_import_cli.py) cover package boundaries, token handling, pagination, the stdio protocol, import settings, duplicate prevention and uncertain results.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
