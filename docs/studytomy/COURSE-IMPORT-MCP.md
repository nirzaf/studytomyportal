# Import private course drafts from a terminal

The [course importer](../../apps/api/scripts/studytomy_course_import.py) runs locally on macOS or Linux. It targets the live [Studytomy Portal](https://lms.studytomy.com/dash/courses) organization named Studytomy Portal, slug `default`, ID `1`. It uses the native course import endpoints and leaves the hosted MCP server, database schema and publication workflow unchanged.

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
* `import` requires `--apply`. It uploads new courses individually, checks each analysis, requests private and unpublished status, and confirms the saved course and chapter count. It skips existing titles after normalizing case and whitespace. It never updates, publishes or deletes an existing course.
* `verify` checks the saved title, organization, privacy, publication state, chapter count and presence of an expected thumbnail. Add `--check-activities` to `verify`, `import` or `serve` to check the activity count and draft flags. That option needs permission to see unpublished activities. The command does not assess teaching quality or compare individual file contents.
* To operate on one item while sharing a directory's journal, pass the directory and `--package` followed by a catalogue SHA-256 or relative ZIP filename.

Keep these packages with staff. They can include quiz keys. Use only a trusted directory containing the material approved for this portal. The server validates permissions and usage limits. A course import does not approve learner access, rights, curriculum mapping or grades.

## Credentials

The terminal reads an organization API token from `~/.config/studytomy/course-import.token`. Use **Developers → API Access** with an expiry and **Courses → Read and Create** for normal imports. Seeing unpublished activities also requires **Courses → Update**. The importer never reads browser credentials. Keep the token out of arguments, MCP configuration, logs and version control.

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

Run `bun run courses serve "$source_path"` for a read-only stdio server. An MCP client starts the process and communicates over standard input and output. No listening port or deployment is needed. An example client entry for an approved import directory is shown below. Replace the three absolute paths. Omit `--apply` to hide the write tool.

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

Call `list_course_packages` for local metadata and `plan_course_import` to check live titles. After reviewing a package, call `import_course_package` with its exact `sha256`. The tool accepts one hash. The caller cannot specify a URL, alternate organization, credential, publication option or arbitrary filesystem path.

## Recovery

Keep `.studytomy-import.jsonl` in the chosen folder, or beside a standalone ZIP. Use the same folder on later runs. During writes the importer locks that journal and records the source UUID, archive digest, submit status and returned course UUID. Keep one importer active per collection. A different machine or directory has its own lock.

If a request times out after submission, the server may already have committed it. Run `plan` and compare the journal with the dashboard before any retry. A pending entry, a changed package, a missing recorded course or multiple matches requires manual reconciliation. Preserve the journal. Do not discard it or rerun the same book under a new title to bypass a conflict. Review any unwanted draft with the administrator using its returned UUID. There is no automatic rollback of earlier successful courses.

## Compatibility

The Studytomy addition is a local stdio adapter over the REST transfer contract in [courses.py](../../apps/api/src/routers/courses/courses.py) and [import_service.py](../../apps/api/src/services/courses/transfer/import_service.py). The inspected Studytomy revision was `fe8d0735cb048f80228d68d2b20bf6ac7d16e8cd`. The recorded LearnHouse baseline was `144c843b4a7910a3340b73e17f0f576afec4cb87`. The [focused tests](../../apps/api/src/tests/studytomy/test_course_import_cli.py) cover package boundaries, token handling, pagination, the stdio protocol, import settings, duplicate prevention and uncertain results.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
