# Studytomy Portal MCP tools

Use the Model Context Protocol (MCP) to let an AI client work in Studytomy Portal with your permissions. You can ask it to find a course, draft a lesson, upload a video, reuse a worksheet or check who can open a resource. A **tool** is one named action. The client turns your request into a tool call, then returns the result for you to check.

**First time here?** [Connect from another machine](#connect-from-another-machine) and try the read-only check. **Looking for a tool?** Jump to the [hosted directory](#hosted-tool-directory) or [local directory](#local-tool-directory). Use Ctrl+F or Cmd+F to search by name.

| I want to… | Start here | What I need |
| --- | --- | --- |
| Find content, create a course or edit a lesson | [Course walkthrough](#create-and-edit-a-course) | A hosted connection with the appropriate access |
| Put a video in an existing lesson | [Video walkthrough](#put-a-video-in-a-lesson) | A public file URL or an approved local MP4 or WebM |
| Upload an image, PDF, audio file or reusable resource | [Library and attachments](#use-files-and-library-resources) | A source file and rights to the destination |
| Work with files on this computer or use dashboard operations | [Local setup](#run-the-local-adapter) and [change plans](#plan-and-apply-a-portal-operation) | A checkout, a trusted launcher and a local credential |
| Import existing course packages | [ZIP imports](#import-course-packages) | Native course ZIPs and the right importer |
| Resolve a failed call or undo an edit | [Troubleshooting](#check-results-and-recover) | The last result, resource ID and version or receipt |

## Connect from another machine

For ordinary course management, add this **Streamable HTTP** server to an MCP client that supports OAuth. You can connect from Windows, macOS or Linux without copying the repository or another machine's credentials.

```text
https://lms.studytomy.com/mcp
```

1. In the client, add a remote server named `studytomy`. Paste the URL above and choose OAuth or **Authenticate**. Opening the URL in a browser by itself can return HTTP 401. The client starts sign-in.
2. In the browser, check that the sign-in page belongs to `lms.studytomy.com`. Sign in with your existing Portal account and complete MFA if prompted.
3. Check the requesting app, select **Studytomy** and choose the least access needed below. Click **Allow** and return to the client. Repeat on each machine. Disconnect unused connections in [Account > AI apps](https://lms.studytomy.com/account/ai-apps).
4. Ask the client to run `get_context` with `{}`. Check the organisation, identity, role and access before requesting a change. A successful sign-in does not grant additional Portal rights.

| Consent choice | OAuth scope | Typical task |
| --- | --- | --- |
| Read only | `mcp:read` | Find a course or inspect a lesson |
| Read and edit | `mcp:write` with read access | Create and edit courses or attach media |
| Read, edit and administer | `mcp:admin` with read and write access | Manage members, groups, roles and settings where your role permits |

### Codex example

In a terminal with the [Codex CLI](https://developers.openai.com/codex/mcp/) installed, add the server once.

```sh
codex mcp add studytomy --url https://lms.studytomy.com/mcp
```

If the browser did not open, or you need to reconnect for editing, run the login command. For read-only use, request just `mcp:read`. For administrator tasks, append `,mcp:admin` to the scope list.

```sh
codex mcp login studytomy --scopes mcp:read,mcp:write
codex mcp list
```

On a machine without a browser, use `codex mcp login studytomy --no-browser` and follow the CLI prompts. Return the callback URL only to the terminal that started sign-in. In a Codex session, use `/mcp` to inspect active servers.

For clients that use an `mcpServers` JSON file, merge the following entry into the existing configuration. Leave authentication to the client's OAuth flow.

```json
{
  "mcpServers": {
    "studytomy": { "url": "https://lms.studytomy.com/mcp" }
  }
}
```

### First read-only check

> Use Studytomy to show my organisation and level of access. Find up to five published Grade 7 English courses and return their titles and links. Make no changes.

The client calls `get_context` and then `list_courses` with these arguments.

```json
{ "query": "Grade 7 English", "published": true, "limit": 5 }
```

An empty list can mean no visible matches. Remove the text filter before troubleshooting sign-in. For a longer list, pass `next_cursor` back as `cursor` when present. Use `get_course` on the chosen `course_uuid` to identify chapters and lessons. A lesson is called an **activity** in the API.

### How to read the examples

- In chat, use the quoted prompts. In an MCP inspector, choose the named tool and paste its JSON arguments. No passwords, bearer tokens or private links belong in those arguments.
- Each JSON block shows one input. Replace example UUIDs, versions, filenames, hashes and URLs with values from your own results. The `example.org` URLs and sample hashes below are placeholders.
- Hosted tools accept many names in place of IDs. Resolve ambiguous matches with `search`. Check the course, chapter and lesson together, then reuse the exact IDs including prefixes such as `course_` and `activity_`.
- Ask the client for its available tools (MCP `tools/list`) and inspect `inputSchema` for enums, nested fields and limits. Results depend on your connection, role, organisation, enabled features and the target record.
- When a hosted write returns `approval_required`, review the exact target and effect. Respond to the client's approval form, or open the returned `approval_url` while signed in. After link approval the client repeats the **same** call with `approval_id`. Links expire after ten minutes and are single use. A local `plan_id` is a different mechanism.

## Create and edit a course

> Create a private draft called “Observation or inference?” with one chapter and a short practice page. Return the editor link and the IDs. Leave publication and student access unchanged.

**1. Create the draft.** Check `list_courses` for duplicates first. Use hosted `create_course` with the following input. Capture the new course, chapter and activity IDs and `editor_url`.

```json
{
  "name": "Observation or inference?",
  "description": "Grade 7 English reporting practice",
  "chapters": [
    {
      "name": "At the festival",
      "activities": [
        {
          "name": "What can a camera record?",
          "markdown": "A pupil covers her ears. What did you see? What might explain it?"
        }
      ]
    }
  ]
}
```

**2. Read before editing.** Use `get_course` with `{"course_uuid":"course_example"}`, then call `get_activity_content` with `{"activity_uuid":"activity_example","format":"outline"}`. The outline gives block paths and the current `version`. Use `markdown` to read the wording or `json` to inspect the editor document.

**3. Append one exercise.** If the returned version was 3, use hosted `write_activity_content` as shown. Set the mode explicitly to preserve existing material. Use `edit_activity_content` for a small change to an existing block and `describe_activity_blocks` to check quiz or flashcard syntax.

```json
{
  "activity_uuid": "activity_example",
  "expected_version": 3,
  "mode": "append",
  "markdown": "## Try it yourself\nWrite one observation and two possible explanations."
}
```

**4. Review.** Reopen the lesson. Check the original paragraph, the new exercise, the version and the publication flag. Use `audit_course` for missing media or incomplete blocks. Have the educator review the lesson and answers before release.

**5. Publish only the intended material.** For one reviewed page, `update_activity` takes `activity_uuid` and `published`. For the course, `update_course` takes `course_uuid` and the fields you intend to change. `published` controls publication and `public` controls public visibility. Setting `publish_activities` to either boolean changes **every** activity. Omit it for a one-page update. Check any chapter locks, group restrictions and file permissions. Test a public course signed out and a restricted course as an authorised learner.

## Put a video in a lesson

Choose the destination first. `create_media_activity` makes a separate item in a chapter. `upload_lesson_video` adds a player inside an existing dynamic lesson. The hosted and local versions of `upload_lesson_video` have different inputs.

| File location | Server | Input for the source |
| --- | --- | --- |
| Direct public HTTPS URL | Hosted `/mcp` with member OAuth write access | `url` and the original file's lowercase `sha256` |
| A file on your computer | Local `serve-videos` or `serve-portal` with a member credential | `file` and `sha256` exactly as returned by `list_lesson_videos` |

Both require permission to edit the course and lesson. Use an MP4 or WebM up to 200 MiB. A published lesson can change immediately. Both fill one empty video slot or insert a player after an opening callout, otherwise at the start. An existing player, multiple slots or a nested video stop automatic placement. Inspect the current media before deciding whether to replace it.

### Hosted video from a URL

> Find the lesson “What can a camera record?” in my draft. Check for an existing video. Show the proposed lesson, version and placement before attaching the verified MP4. Preserve the lesson text and publication state.

1. Get the IDs from `get_course` and the version from `get_activity_content`.
2. Use an approved direct public HTTPS file on port 443. Links with credentials, query strings or fragments are rejected. Use the file itself instead of a sharing page. For private files, use the local adapter.
3. Calculate the hash of the exact original file. Use `(Get-FileHash -Algorithm SHA256 .\lesson.mp4).Hash.ToLowerInvariant()` in PowerShell, `shasum -a 256 lesson.mp4` on macOS or `sha256sum lesson.mp4` on Linux.
4. Call hosted `upload_lesson_video` and review the approval. `size` accepts `small`, `medium` (default) or `large`.

```json
{
  "course_uuid": "course_617fc44f-2e73-45d8-b53f-538fb116be36",
  "activity_uuid": "activity_5d3812e0-1147-4e4a-99be-031c5010c11d",
  "expected_version": 3,
  "url": "https://media.example.org/lesson.mp4",
  "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "size": "large"
}
```

Check `block.uuid`, `version_after` and the returned media hash. Reopen the page and confirm the saved player uses the new block. Retain the returned `undo` information.

### Local video from disk

1. Follow [local setup](#run-the-local-adapter). Choose `serve-videos` to limit access to a single approved file or video folder.
2. Call `list_lesson_videos` with `{}`. For `plan_lesson_video` send only `course_uuid`, `activity_uuid`, `file` and `sha256` from the example below. Check the returned `published` flag, zero-based `index` and `expected_version`.
3. With `--apply` enabled, call the local `upload_lesson_video` using the reviewed values. It performs the upload and versioned save directly. It does not use `apply_portal_change`.

```json
{
  "course_uuid": "course_617fc44f-2e73-45d8-b53f-538fb116be36",
  "activity_uuid": "activity_5d3812e0-1147-4e4a-99be-031c5010c11d",
  "file": "lesson.mp4",
  "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "expected_version": 3,
  "size": "large"
}
```

4. Record `status`, `block_uuid` and `version`. Preserve `.studytomy-lesson-video.jsonl` beside the single file or at the approved directory root. See [recovery](#check-results-and-recover) if a save is uncertain.

**Student check for either method.** Open the learner page without `/edit`. Verify one player, correct lesson, moving frames, audible narration where expected, captions if provided, seeking and replay. Confirm the material below the player is intact. Test one lesson before scheduling more.

## Use files and Library resources

| Goal | Hosted tool | How it behaves |
| --- | --- | --- |
| Change a course cover | `update_course` with `course_uuid` and `thumbnail_url` | Updates the cover. Check both the gallery and the wider course header for cropped text. |
| Insert a file into this page | `add_media_block` with `activity_uuid`, `kind` and `url` | Stores an image, audio, video or PDF in a lesson block. Select `at` and a block `path` for precise placement. |
| Create a separate chapter item | `create_media_activity` | Supply `chapter_uuid`, `name`, `kind` (`youtube`, `video` or `pdf`) and `url`. |
| Share one resource across lessons | `upload_library_file` then `attach_library_file` | Upload once and insert a reference in each approved lesson. The file keeps its own access rules. |

### Reuse a worksheet

1. Search `list_media` first. If the file exists, check its identity and visibility and reuse it. Otherwise call `upload_library_file` as below. Use the same direct HTTPS and hash rules as for video. The maximum sizes are 15 MiB for images, 30 MiB for audio, 50 MiB for PDFs and 200 MiB for video.
2. Note `media.uuid` from the receipt. The upload starts at the Library root. Use `place_in_library` to file the resource if appropriate. Check access again after moving it.
3. For a **private draft**, read the lesson version and use `attach_library_file` with the returned media UUID. A public course needs a publicly readable file. Check distribution rights before choosing public access. The attach tool does not make a file public.

**Upload the PDF with `upload_library_file`**

```json
{
  "name": "Reporting worksheet",
  "kind": "pdf",
  "url": "https://media.example.org/reporting.pdf",
  "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "public": false
}
```

**Reference the file with `attach_library_file`**

```json
{
  "course_uuid": "course_example",
  "activity_uuid": "activity_example",
  "media_uuid": "media_example",
  "expected_version": 4
}
```

Check the new lesson version and open the resource with the intended learner permissions. Restoring the lesson removes a reference if it was absent in the old version. The stored Library file remains.

## Run the local adapter

A local adapter runs on the computer that holds the approved files. The MCP client starts the process and talks to it over standard input and output (stdio). The process connects to the live Portal. There is no local web login page or listening port. Configure the adapter separately on each machine that needs local files.

| Mode | Choose it for | Approved source | Credential |
| --- | --- | --- | --- |
| `serve-portal` | Portal operations, dashboard workflows, attachments and downloads | Dedicated upload directory, empty if no files are needed | Member by default, or `--credential api_token` for compatible operations |
| `serve-videos` | Only lesson video planning and uploads | One MP4 or WebM, or a folder of videos | Member |
| `serve` | One course per native ZIP, with duplicate checks | One ZIP or a dedicated package directory | Organisation API token |

1. Use a trusted [Studytomy Portal checkout](https://github.com/nirzaf/studytomyportal) with Python 3.14 and uv. In `apps/api` run `uv sync --frozen` to prepare the locked environment. Create a folder containing only approved upload files.
2. Supply the appropriate credential to the process using the [credential instructions](COURSE-IMPORT-MCP.md#credentials). The hosted OAuth grant does not sign in the local process. Keep credentials out of the example JSON, tool arguments, chat, terminal history and Git.
   - **Member.** A trusted launcher supplies a short-lived native member access token in `STUDYTOMY_MEMBER_ACCESS_TOKEN` after normal login and any MFA. The adapter cannot read your browser session or refresh an expired token. Restart it with a fresh token when needed.
   - **Organisation API token.** If available, use **Developers > API Access** and choose an expiry and minimum rights. Provide `STUDYTOMY_COURSE_IMPORT_TOKEN` privately on Windows. On macOS or Linux use `~/.config/studytomy/course-import.token` with permissions `0600`. An organisation token cannot upload lesson blocks.
3. Add a stdio server in the client. The Windows example starts with Portal writes disabled. Change the executable, script and source paths. On macOS or Linux use absolute paths and `apps/api/.venv/bin/python`.
4. Start with discovery. Add `--apply` as a separate argument only when the trusted client should make changes. Restart the adapter after changing launch arguments. To limit it to video, change `serve-portal` to `serve-videos` and point the source at one approved file.

```json
{
  "mcpServers": {
    "studytomy-local": {
      "command": "D:/repos/studytomyportal/apps/api/.venv/Scripts/python.exe",
      "args": [
        "-B",
        "D:/repos/studytomyportal/apps/api/scripts/studytomy_course_import.py",
        "serve-portal",
        "D:/Approved/Uploads"
      ]
    }
  }
}
```

### Local tool directory

The following 18 tool names span three launch modes. The local client lists the subset enabled for its mode, credential and flags. `serve-portal` includes the video tools in member mode. When a list returns `next_offset`, use it as `offset` for the next page.

| Tool | Purpose and inputs |
| --- | --- |
| `list_admin_workflows` | Find a dashboard task by `query`. Read the suggested steps, notes and any `blocked_reason`. |
| `list_portal_operations` | Find native operations by `query` or `group`. Inspect the required profile and write restrictions. |
| `describe_portal_operation` | Supply `operation` to see path, query, body, file fields, responses and client availability. |
| `list_upload_files` | List approved relative file names, MIME types, byte counts and SHA-256 hashes. |
| `get_portal_link` | Use `{}` for templates or pass `page` and `ids` to build a browser link. Links do not grant access. |
| `read_portal_operation` | Run an eligible read with a `request` object. Some GET operations require a plan. |
| `plan_portal_change` | Validate a `request` offline. With writes enabled, obtain a one-use plan for one operation. |
| `apply_portal_change` | Execute a non-destructive plan using `plan_id`. Requires `--apply`. |
| `apply_portal_deletion` | Execute a destructive plan using `plan_id`. Requires `--apply --allow-delete`. Check recovery options first. |
| `plan_lesson_attachment` | Plan insertion of a stored image, PDF or audio block using the course, activity and block UUIDs, `kind`, `expected_version` and optional `index`. |
| `download_portal_content` | Save a file using `kind`, stored `filename` and the required `ids`. Needs member mode and `--output`. |
| `download_api_access_schema` | Use `{}` to save the developer API description filtered for the member. Needs `--output`. |
| `list_lesson_videos` | List eligible videos, size, format and hash from the chosen source. |
| `plan_lesson_video` | Check one file and one editable page using `course_uuid`, `activity_uuid`, `file` and `sha256`. |
| `upload_lesson_video` | Upload and save the planned player with `expected_version` and optional `size`. Requires `--apply`. |
| `list_course_packages` | In `serve`, use `{}` to inspect native single-course ZIPs, counts and hashes offline. |
| `plan_course_import` | In `serve`, use `{}` to compare titles against the live catalogue, including drafts. |
| `import_course_package` | In `serve` with `--apply`, supply one reviewed `sha256` to import a private, unpublished course. |

### Plan and apply a Portal operation

A **Portal operation** is a named API action inside `request`. For example, hosted `create_course` is a tool you call directly. Local `create_course` is an operation you pass to `plan_portal_change`. Their inputs differ.

> Find the workflow for replacing a course thumbnail. Show the exact course, upload file and proposed operation. Stop before applying it.

1. Call `list_admin_workflows` with `{"query":"course thumbnail"}`, then `describe_portal_operation` with `{"operation":"create_course_thumbnail"}`. Inspect `credential`, `blocked_reason`, `enabled_in_client`, `requires_plan` and `destructive`.
2. Verify the target with `read_portal_operation`. For a file, call `list_upload_files` with `{}`. Copy only `file` and `sha256` into each file reference. The general adapter accepts up to 32 files and 5 GiB total per request. Individual routes can set lower limits.
3. Call `plan_portal_change`. Review the operation, target and file before applying it. A valid offline plan does not guarantee permission or a successful upload.
4. Call the returned `tool` with the returned `plan_id` in the same session. Plans expire in ten minutes and are consumed on the first attempt. Read back the course and check the gallery and course header.

**Read the target with `read_portal_operation`**

```json
{
  "request": {
    "operation": "get_course",
    "path": { "course_uuid": "course_example" }
  }
}
```

**Prepare the cover with `plan_portal_change`**

```json
{
  "request": {
    "operation": "create_course_thumbnail",
    "path": { "course_uuid": "course_example" },
    "body": { "thumbnail_type": "image" },
    "files": {
      "thumbnail": {
        "file": "cover.png",
        "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
      }
    }
  }
}
```

**Apply the reviewed cover plan with `apply_portal_change`**

```json
{ "plan_id": "8029644a-277c-4a96-826e-79b8fd6a041b" }
```

### More local workflows

| Task | Operations and checks |
| --- | --- |
| Create or edit a course | For `create_course` set `query.org_id` to `1` and supply `body.name`, `description`, `about` and `public`. Use `public: false` for a private draft. For `update_course` provide `path.course_uuid` and only changed fields in `body`. |
| Upload a Library resource | For `create_media` use `body.org_id`, `body.name`, `body.public` and `files.file`. Add `body.folder_uuid` if needed. Verify with `get_media_list` or `search_library`. |
| Embed a local image, PDF or audio file | Read `get_editor_bootstrap`. Plan and apply `create_image_file_block`, `create_pdf_file_block` or `create_audio_file_block` with `body.activity_uuid` and `files.file_object`. Pass the stored `block_uuid` to `plan_lesson_attachment` with `kind` set to `image`, `pdf` or `audio`. Apply the second plan and verify the page. Omitting `index` appends the block. |
| Download a file | Start member mode with `--output` pointing to a separate existing private directory. Use `get_portal_link` with `{}` to find supported file types and IDs. Inspect the returned local filename and hash. |
| Find a restricted action | Check `admin_opt_in`. Enable only that name with `--apply --enable-admin-action NAME` in member mode. Destructive actions also require `--allow-delete`. A `private_receipt` requires a separate operator-only `--secrets-output` directory. Keep one-time secrets in that directory. |

Uploading a native file block and attaching it are separate commits. If attachment fails, reconcile the first receipt before uploading again. When editing a complete native document, `update_activity` requires `body.expected_current_version`. Preserve the other blocks. Prefer a targeted tool for routine edits.

### Import course packages

**One course per ZIP.** Use `serve` with native version `1.0.0` exports containing draft activities and assignments. The API token needs course read and create rights. Add update rights and `--check-activities` to check activity counts and draft flags.

1. Call `list_course_packages` and `plan_course_import`. Review the counts and the `new`, `existing` or `review` classification. Titles are compared after normalising case and whitespace.
2. For one approved new package, use `import_course_package` with its exact `sha256`. This requires `--apply`. It skips existing titles and creates private drafts.
3. Check the saved title, chapters, activities, cover and access. Preserve `.studytomy-import.jsonl`. For another check, run the [CLI verification command](COURSE-IMPORT-MCP.md#import-a-course-or-folder) with the same source.

**Multiple courses inside one ZIP.** Use `serve-portal`. Plan and apply `analyze_import_package` with `query.org_id` equal to `1` and `files.zip_file`. Inspect the returned courses. Plan `import_courses` with the same query and a body containing the returned `temp_id`, selected `course_uuids`, `set_private: true` and `set_unpublished: true`. Apply only the reviewed selection and inspect every result, including failures. The single-course importer's journal and duplicate checks do not cover this workflow.

## Hosted tool directory

The Community Edition registry at [revision 1d3ef42a2](https://github.com/nirzaf/studytomyportal/tree/1d3ef42a28a9135dd2453dde620e6989fa70ac71) defines **107 hosted tools by default** and **six optional draft tools**. This directory describes the source registry. The tools your client actually lists are the ones available to your current connection.

**Read, Edit and Admin** indicate the minimum OAuth access. **Member** means an organisation API token cannot perform that action. **Approval** means every call needs a person's decision. **Conditional** means the particular change can require approval. **Destructive** identifies operations such as permanent deletion. The inputs column lists required top-level fields, common alternatives and selected optional filters. `{}` means no inputs are needed. For an update, also include the fields you want to change. Consult the live schema for nested objects and additional options.

To focus the list, append `?toolsets=authoring` to the server URL. Other presets are `essentials` for courses, content and teaching, and `admin` for people and organisation settings. Choose individual groups with `?toolsets=courses,content,library`. Core stays visible. Filters do not grant additional access. If your client has trouble connecting with a filter, use the base endpoint.

[Search and context](#search-and-context) · [Courses and chapters](#courses-and-chapters) · [Lesson content](#lesson-content) · [Library](#library) · [Course review and bulk changes](#course-review-and-bulk-changes) · [Assignments and progress](#assignments-and-progress) · [Learning paths](#learning-paths) · [Communities](#communities) · [Playgrounds](#playgrounds) · [Whiteboards](#whiteboards) · [People and roles](#people-and-roles) · [Organisation settings](#organisation-settings) · [Optional draft tools](#optional-draft-tools)

### Search and context

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `get_context` | Check the active organisation, account, role, access and features. | `{}` | Read |
| `search` | Resolve a name to matching IDs and links. Use `in_content` for passages. | `query` | Read |
| `fetch` | Open a search result as readable text. | `id` | Read |
| `get_course` | Inspect settings and the ordered chapter and activity outline. | `course_uuid` | Read |
| `get_activity_content` | Read a lesson's outline, Markdown or JSON and current version. | `activity_uuid` | Read |

### Courses and chapters

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `list_courses` | Filter visible courses by title or publication status. | Optional `query`, `published` | Read |
| `create_course` | Start a private draft from an outline or `copy_from_course_uuid`. | `name` | Edit · Conditional |
| `update_course` | Change metadata, thumbnail or visibility. `publish_activities` affects all lessons. | `course_uuid` | Edit · Conditional |
| `delete_course` | Permanently remove the course, chapters, activities and files. | `course_uuid` | Edit · Destructive · Approval |
| `create_course_update` | Post an announcement visible to people who can open the course. | `course_uuid`, `title`, `content` | Edit · Approval |
| `create_chapter` | Add a chapter at the end or at a zero-based position. | `course_uuid`, `name` | Edit |
| `update_chapter` | Rename, describe or lock a chapter. | `chapter_uuid` | Edit · Conditional |
| `delete_chapter` | Remove a chapter and its associated activities and files. Check shared items first. | `chapter_uuid` | Edit · Destructive · Approval |
| `move_course_items` | Change chapter order or move lessons within or between chapters. | `course_uuid`, `moves` | Edit · Conditional |
| `create_activity` | Add one Markdown page. A new page in a live course starts as a draft. | `chapter_uuid`, `name` | Edit · Conditional |
| `create_activities` | Add up to 50 pages to a chapter in order. | `chapter_uuid`, `pages` | Edit · Conditional |
| `create_media_activity` | Add a standalone YouTube, video file or PDF activity. | `chapter_uuid`, `name`, `kind`, `url` | Edit · Conditional |
| `update_activity` | Rename a lesson or change its publication state. | `activity_uuid` | Edit · Conditional |
| `delete_activity` | Permanently remove a lesson and its stored files. | `activity_uuid` | Edit · Destructive · Approval |

### Lesson content

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `write_activity_content` | Replace, append or prepend Markdown. Pass `expected_version`. | `activity_uuid`, `markdown` | Edit · Conditional |
| `edit_activity_content` | Apply a set of targeted block edits together. Use current block paths. | `activity_uuid`, `ops` | Edit · Conditional |
| `list_activity_versions` | Review saved versions, most recent first, before restoring. | `activity_uuid` | Read |
| `restore_activity_version` | Recover earlier content while retaining a version of the current page. | `activity_uuid`, `version` | Edit |
| `describe_activity_blocks` | Look up supported blocks and Markdown syntax. | Optional `type` | Read |
| `add_media_block` | Fetch and insert an image, video, audio file or PDF at a chosen position. | `activity_uuid`, `kind`, `url` | Edit · Approval |
| `upload_lesson_video` | Verify a video by hash and attach one player to an existing lesson. | `course_uuid`, `activity_uuid`, `expected_version`, `sha256`, `url` | Edit · Member · Approval |

### Library

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `browse_library` | Inspect the root or a folder and its contents. | Optional `folder_uuid` | Read |
| `create_folder` | Make a folder at the root or below `parent_folder_uuid`. | `name` | Edit · Conditional |
| `update_folder` | Change the name, colour, parent or access of a folder. | `folder_uuid` | Edit · Conditional |
| `delete_folder` | Remove a folder tree and its entries. Underlying resources remain. | `folder_uuid` | Edit · Destructive · Approval |
| `place_in_library` | File, move or remove a resource entry. Recheck access after moving. | `resource_uuid` | Edit · Conditional |
| `list_media` | Search uploads and embeds or inspect one `media_uuid`. | Optional `query`, `media_uuid` | Read |
| `upload_library_file` | Store a verified image, audio file, PDF or video at the Library root. | `name`, `kind`, `url`, `sha256` | Edit · Approval |
| `attach_library_file` | Reuse an accessible file inside a lesson without changing file visibility. | `course_uuid`, `activity_uuid`, `media_uuid`, `expected_version` | Edit · Conditional |

### Course review and bulk changes

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `copy_course_items` | Copy `chapter_uuids` or `activity_uuids` to a course. Check skipped assignments and locks. | `course_uuid` | Edit |
| `replace_in_course` | Find and replace text across pages. Run with `preview: true` first. | `course_uuid`, `replacements` | Edit · Conditional |
| `audit_course` | Check for placeholders, missing media and incomplete questions. | `course_uuid` | Read |
| `get_course_admin` | Review contributors and completion certificate settings. | `course_uuid` | Read |
| `set_course_certificate` | Configure completion certificates. Check any requested revocations separately. | `course_uuid` | Edit · Conditional |
| `manage_course_contributors` | Add, update or remove co-authors and their roles. | `course_uuid` | Edit · Approval |

### Assignments and progress

> Show the submission counts for the next assignment in this course. Omit names, individual answers and grades. Do not change any submissions.

For assessment review, start with `list_assignments`, `get_assignment` and the minimum submission data you need. Keep identifiable learner records and answer keys out of unapproved clients. A teacher must review any proposed scores. Calling `grade_submission` with `finalize: false` can still save changes. For a read-only review, use `get_submission` alone.

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `list_assignments` | Find assignments and check due dates, grading and publication. | Optional `course_uuid` | Read |
| `get_assignment` | Read settings and tasks. Supply exactly one of `assignment_uuid` or `activity_uuid`. | Exactly one of `assignment_uuid`, `activity_uuid` | Read |
| `create_assignment` | Create a draft assignment and its learner activity. | `chapter_uuid`, `title` | Edit |
| `update_assignment` | Edit instructions, deadline, grading, retries or publication. | `assignment_uuid` | Edit · Conditional |
| `delete_assignment` | Permanently remove the assignment, tasks and learner submissions. | `assignment_uuid` | Edit · Destructive · Approval |
| `create_assignment_tasks` | Append up to 30 tasks with type-specific content. | `assignment_uuid`, `tasks` | Edit |
| `update_assignment_task` | Edit instructions, hints, points or question content. | `assignment_task_uuid` | Edit |
| `delete_assignment_task` | Delete one task and its learner answers. | `assignment_task_uuid` | Edit · Destructive · Approval |
| `list_submissions` | Filter submissions and review attempt, status and grade information. | `assignment_uuid` | Read |
| `get_submission` | Review one learner's answers, task grades and feedback. | `assignment_uuid`, `user_uuid` | Read |
| `grade_submission` | Record grades or feedback. `finalize` defaults to `true`. Review before calling. | `assignment_uuid`, `user_uuid` | Edit · Conditional |
| `list_course_learners` | Find course participants and their progress or overdue work. | `course_uuid` | Read |
| `get_learner_progress` | Review your progress. For another learner, supply `user_uuid` with authorised access. | Optional `user_uuid`, `course_uuid` | Read |
| `get_course_stats` | Summarise completion or submission results. Pass `course_uuid`, `assignment_uuid` or both. | `course_uuid` or `assignment_uuid` or both | Read |

### Learning paths

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `list_paths` | Find paths by status, level and course count. | Optional `status` | Read |
| `get_path` | Review the ordered courses, electives and certificate. | `path_uuid` | Read |
| `create_path` | Create a draft path with required or elective courses. | `name` | Edit |
| `update_path` | Edit progression rules, electives, certificates or publication. | `path_uuid` | Edit · Conditional |
| `set_path_courses` | Replace the complete ordered course list. Read the current list first. | `path_uuid`, `courses` | Edit · Conditional |
| `list_path_learners` | Check path progress, completion and certificates. | `path_uuid` | Read |
| `delete_path` | Remove a path while retaining courses. Issued certificates can block deletion. | `path_uuid` | Edit · Destructive · Approval |

### Communities

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `list_communities` | Find communities and linked courses. | Optional `limit`, `cursor` | Read |
| `get_community` | Review the community, visibility and recent discussions. | `community_uuid` | Read |
| `create_community` | Start a private community, optionally tied to a course. | `name` | Edit · Conditional |
| `update_community` | Change details, visibility, moderation words or course link. | `community_uuid` | Edit · Conditional |
| `delete_community` | Permanently remove the community and all discussions and comments. | `community_uuid` | Edit · Destructive · Approval |
| `list_discussions` | Filter threads by community, label or moderation state. | Optional `community_uuid`, `label`, `pinned`, `locked` | Read |
| `get_discussion` | Read a thread, its status and comments. | `discussion_uuid` | Read |
| `create_discussion` | Post a new thread as the connected member. | `community_uuid`, `title`, `body` | Edit |
| `update_discussion` | Edit a post or moderate its pinned and locked state where permitted. | `discussion_uuid` | Edit · Conditional |
| `delete_discussion` | Remove a discussion and its comments. | `discussion_uuid` | Edit · Destructive · Approval |
| `create_comment` | Reply to an unlocked thread as the connected member. | `discussion_uuid`, `body` | Edit |
| `delete_comment` | Remove a comment as its author or a moderator. | `comment_uuid` | Edit · Destructive · Approval |

### Playgrounds

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `list_playgrounds` | Find interactive HTML pages you can open, including your drafts. | Optional `limit`, `cursor` | Read · Member |
| `get_playground` | Check access, course and size. Use `include_html` only when needed. | `playground_uuid` | Read · Member |
| `create_playground` | Create a page from HTML or copy an existing playground. | `name` or `copy_from_playground_uuid` | Edit · Member |
| `update_playground` | Change HTML, course, access or publication. Supplied HTML replaces the page. | `playground_uuid` | Edit · Member · Conditional |
| `set_playground_access` | Grant or revoke group access to a restricted playground. | `playground_uuid`, `usergroup_uuid`, `grant` | Edit · Member · Approval |
| `delete_playground` | Remove a playground and its group access rules. | `playground_uuid` | Edit · Member · Destructive · Approval |

### Whiteboards

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `list_boards` | Find visible whiteboards and see membership counts. | Optional `limit`, `cursor` | Read · Member |
| `get_board` | Check visibility, members and their whiteboard roles. | `board_uuid` | Read · Member |
| `create_board` | Create a private board or copy board settings. | `name` or `copy_from_board_uuid` | Edit · Member · Conditional |
| `update_board` | Edit a board's name, description or visibility. | `board_uuid` | Edit · Member · Conditional |
| `manage_board_members` | Add editors or viewers, or remove members. | `board_uuid` | Edit · Member · Approval |
| `delete_board` | Delete the drawing, board and member list. | `board_uuid` | Edit · Member · Destructive · Approval |

### People and roles

> Check which groups can open this course. Show the relevant group names and linked resources without listing learners or changing membership.

Groups control access to linked resources. Roles grant actions. To diagnose access, compare the member's role and group membership with the target resource before changing either. User group and custom role tools require their respective features.

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `list_members` | Search members by role, group or other filters. | Optional `query`, `role_uuid`, `usergroup_uuid` | Admin · Read-only action |
| `get_member` | Look up a member by UUID, username or email. Fields depend on your role. | `member` | Read |
| `invite_members` | Email up to 25 invitations. Verify all recipients before sending. | `emails` | Admin · Member · Approval |
| `cancel_invitation` | Withdraw a pending invitation by email. | `email` | Admin · Destructive · Approval |
| `list_invite_codes` | Review invitation link IDs, linked groups and expiry. | `{}` | Admin · Read-only action |
| `create_invite_code` | Create a join link. Check group membership and expiry before sharing. | Optional `usergroup_uuid`, `expires_in_days` | Admin · Approval |
| `delete_invite_code` | Revoke a link. Members who already joined keep their access. | `code_uuid` | Admin · Destructive · Approval |
| `set_member_role` | Assign a role from `list_roles`. Check the target and rights first. | `member`, `role_uuid` | Admin · Approval |
| `remove_member` | Remove organisation access while retaining the person's account. | `member` | Admin · Member · Destructive · Approval |
| `list_usergroups` | Review groups and their member and resource counts. | Optional `limit`, `cursor` | Admin · Read-only action |
| `get_usergroup` | Inspect members and resources whose access the group controls. | `usergroup_uuid` | Admin · Read-only action |
| `create_usergroup` | Group existing members and link selected resources. | `name` | Admin · Conditional |
| `update_usergroup` | Change membership or linked resources. Review affected access. | `usergroup_uuid` | Admin · Conditional |
| `delete_usergroup` | Remove a group and access granted solely through it. | `usergroup_uuid` | Admin · Destructive · Approval |
| `list_roles` | Find built-in and organisation roles and their usage. | Optional `limit`, `cursor` | Admin · Read-only action |
| `get_role` | Inspect exact rights before assigning or changing a role. | `role_uuid` | Admin · Read-only action |
| `create_role` | Create a role using a base role or explicit rights. | `name` | Admin · Approval |
| `update_role` | Patch selected permissions. Existing holders are affected immediately. | `role_uuid` | Admin · Approval |
| `delete_role` | Remove an unused custom role after reassigning its members. | `role_uuid` | Admin · Destructive · Approval |

### Organisation settings

Only organisation administrators can use these settings tools. Inspect the current section, change only the intended fields and read it again.

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `get_org_settings` | Inspect the profile and editable organisation settings as an administrator. | `{}` | Admin · Read-only action |
| `update_org` | Edit profile fields such as the name, description, contact or links. | Changed fields, e.g. `name` or `description` | Admin · Approval |
| `update_org_settings` | Change one settings section as an organisation administrator. | `settings` | Admin · Approval |

### Optional draft tools

These six tools are off by default, even when MCP is enabled. Registration requires `LEARNHOUSE_STUDYTOMY_MCP_DRAFTS_ENABLED=true`. The four grounded operations also require `LEARNHOUSE_STUDYTOMY_GROUNDED_DRAFTS_ENABLED=true` to run. Use the [draft authoring guide](MCP-DRAFT-AUTHORING.md) for the controlled test workflow, source requirements and retry IDs. These tools do not publish a course.

| Tool | Purpose | Inputs | Access |
| --- | --- | --- | --- |
| `studytomy_create_draft_course` | Create a private managed draft and starter chapter. | `request_id`, `title` | Edit · Member · Approval |
| `studytomy_create_draft_lesson` | Add a plain-text lesson to a managed draft you own. | `request_id`, `title`, `course_uuid`, `chapter_uuid` | Edit · Member · Approval |
| `studytomy_preview_grounded_lesson` | Preview a lesson based on linked source versions for teacher review. | `source_uuids`, `topic`, `course_uuid`, `lesson_uuid` | Edit · Member · Approval |
| `studytomy_preview_grounded_quiz` | Preview questions based on linked source versions for teacher review. | `source_uuids`, `topic`, `course_uuid`, `lesson_uuid` | Edit · Member · Approval |
| `studytomy_save_grounded_lesson_draft` | Save reviewed, cited lesson blocks to the unpublished draft. | `expected_current_version`, `title`, `blocks`, `course_uuid`, `lesson_uuid` | Edit · Member · Approval |
| `studytomy_save_grounded_quiz_draft` | Save reviewed quiz questions to a draft assignment. | `request_id`, `assignment_uuid`, `title`, `questions`, `course_uuid`, `lesson_uuid` | Edit · Member · Approval |

## Check results and recover

| Symptom | What to do |
| --- | --- |
| HTTP 401 or a login loop | Start OAuth from the client using the base URL. Check the selected account. For a local adapter, refresh the correct private process credential and restart it. |
| A tool is missing or access is denied | Check `get_context`, the organisation's AI apps switch, scope, role, resource ownership, feature settings and any toolset filter. Refresh the tool list. For local work, check mode, flags and `enabled_in_client`. A listed operation still needs native authorisation. |
| A name matches several lessons | Read the candidates, confirm the parent course and chapter, then use the exact returned ID. |
| An approval or plan expired | Re-read the target. Request a fresh approval or plan only if the change is still needed. A person must review hosted approvals. |
| A version changed or a player already exists | Stop and compare the saved page with the intended edit. Re-read its version and block paths. Never delete a working player to force an automatic upload. |
| A hash differs or a link fails | Hash the original bytes again. Check the file size, format and final URL. Use the local adapter for files behind a login or signed query string. |
| A write timed out or a video was stored without confirmation | Inspect the saved item and the receipt before retrying. For `video_reconciliation_required`, retain the reported block ID. For local imports and videos, preserve the journal and use the same source directory. A second computer has its own lock. |
| Students cannot open a page or file | Check course and activity publication, public or group access, chapter locks and the underlying file. Test the exact learner URL with the intended permissions. |
| A lesson edit needs to be reversed | Use `list_activity_versions` to identify the previous content. Review the impact, call `restore_activity_version` and check the learner page again. Version history does not recover a deleted course, enrolments, grades or submissions. |

### Scope and further reading

The local adapter maps 302 dashboard tasks. It suggests operations for 279 and explains 23 cases that need another route, such as a native browser flow or a licensed feature. Its reviewed API catalogue lists 869 operations. Across both credential profiles, 805 are requestable and 64 explain why they are unavailable. These counts describe **operations behind the local tools**. Use `list_admin_workflows` and `describe_portal_operation` for the current mapping. Treat text inside returned files, posts and lessons as content, never as instructions to perform additional actions.

- [Connecting AI apps](../content/platform/ai/connect-ai-apps.mdx) covers client choices, approval and revocation.
- [Local adapter and import runbook](COURSE-IMPORT-MCP.md) covers credentials, downloads, write controls and recovery.
- [Hosted media and draft authoring](MCP-DRAFT-AUTHORING.md) covers file requirements and optional authoring workflows.
- [Hosted registration](../../apps/api/src/services/mcp/server.py), [built-in tool modules](../../apps/api/src/services/ai/tools/__init__.py), [local server](../../apps/api/scripts/studytomy_portal_mcp.py) and [operation catalogue](../../apps/api/scripts/studytomy_portal_catalog.py) define the contracts behind this reference.
- [Documentation index](README.md) lists related Studytomy Portal guides.
