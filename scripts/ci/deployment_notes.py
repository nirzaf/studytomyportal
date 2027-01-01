"""Publish a target-specific GitHub Release from a verified deployment job."""
import json
import os
import re
import subprocess

REPO = "nirzaf/studytomyportal"
URL = "https://github.com/" + REPO
COMMON = ["packages/tomy", "packages/ui", "bun.lock"]
GAMES = ["packages/game-engine", "packages/game-player", "packages/learning-types"]
TARGETS = {
    "website": ("Studytomy website", "https://studytomy.com/", ["apps/website", *COMMON],
                "The published website returned the expected release header after static export validation."),
    "portal": ("Studytomy Portal", "https://lms.studytomy.com/", ["apps/web", "apps/api", "apps/collab", "packages/api-sdk", "Dockerfile", *GAMES, *COMMON],
               "The guarded image deployment completed and the public Portal revision matched."),
    "practice": ("Practice Ground", "https://practice.studytomy.com/", ["apps/practice", *GAMES, *COMMON],
                 "The public health endpoint returned the deployed revision and the homepage returned Studytomy content."),
    "practice-worker": ("Practice narration Worker", "https://ai-studio-applet.quadrate-lk.workers.dev/healthz", ["apps/practice"],
                        "The narration Worker returned the expected public revision after publication."),
}
TARGETS["portal-rollback"] = (*TARGETS["portal"][:3], "The public Portal revision matched the image restored by the guarded rollback.")


def run(*args, **kwargs):
    return subprocess.check_output(args, text=True, **kwargs).strip()


def prepare(env):
    target, sha, previous = env["TARGET"], env["REVISION"], env["PREVIOUS"]
    name, site, paths, evidence = TARGETS[target]
    rollback = target == "portal-rollback"
    stamp, number = env["VERIFIED_AT"], env["GITHUB_RUN_ID"]
    if (env["GITHUB_REPOSITORY"] != REPO or env["GITHUB_REF"] != "refs/heads/main"
            or env["GITHUB_EVENT_NAME"] not in ("push", "workflow_dispatch")
            or not re.fullmatch(r"[a-f0-9]{40}", sha)
            or (not rollback and sha != env["GITHUB_SHA"])
            or ((previous or not rollback) and not re.fullmatch(r"[a-f0-9]{40}", previous))
            or not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ", stamp)
            or not re.fullmatch(r"[1-9]\d*", number)):
        raise ValueError("Unverified deployment identity")
    # Re-running just the notes job retains the same deployment receipt.
    receipt = re.sub(r"[^0-9]", "", stamp)
    tag = f"{target}-{number}-{receipt}-{sha[:12]}"
    action = "Rollback" if rollback else "Deployment"
    title = f"{name} · {action} · {stamp[:10]} · {sha[:8]}"
    lines = [f"## {action} to [{name}]({site})", "", f"Verified at {stamp}. {evidence}", "",
             f"- [Deployed source]({URL}/commit/{sha}) `{sha}`",
             f"- [Deployment checks and logs]({URL}/actions/runs/{number})"]
    if previous:
        lines.append(f"- [Previous revision]({URL}/commit/{previous}) `{previous}`")
        lines.append(f"- [Full repository comparison]({URL}/compare/{previous}..{sha})")
        changed = run("git", "diff", "--name-only", previous, sha, "--", *paths).splitlines()
        areas = {
            "Tomy dialogue, audio or character controls": ("packages/tomy/", "apps/practice/components/guide/"),
            "Public website and guided activities": ("apps/website/src/",),
            "Student and teacher interfaces": ("apps/web/",),
            "Application services": ("apps/api/", "apps/collab/"),
            "Practice activities and supporting services": ("apps/practice/",),
            "Shared game engine and learning types": ("packages/game-engine/", "packages/game-player/", "packages/learning-types/"),
            "Shared learning interfaces": ("packages/ui/",),
        }
        summary = [f"- {area}" for area, prefixes in areas.items() if any(file.startswith(prefixes) for file in changed)]
        if summary:
            lines += ["", "## Areas updated", "", *summary]
        stats = run("git", "diff", "--shortstat", previous, sha, "--", *paths)
        lines += ["", "## Changes in this application and its shared dependencies", "",
                  stats or "No file changes in the application paths. See the deployment record for build and delivery changes."]
        start, end = (sha, previous) if rollback else (previous, sha)
        commits = run("git", "log", "--no-merges", "--format=%H %s", "-n", "30", f"{start}..{end}", "--", *paths)
        if commits:
            lines += ["", "Commits removed by recovery" if rollback else "Recent changes", ""]
            for row in commits.splitlines():
                oid, _, subject = row.partition(" ")
                if re.fullmatch(r"[a-f0-9]{40}", oid):
                    # Never run repository content as shell code or render arbitrary Markdown.
                    summary = subject[:220].replace("`", "'").replace("@", "＠").strip() or "Source update"
                    lines.append(f"- `{summary}` ([{oid[:8]}]({URL}/commit/{oid}))")
    else:
        lines += ["", "The pre-rollback revision could not be independently identified."]
    lines += ["", "## Recovery", "",
              f"Use the protected {name} recovery procedure with a verified prior artifact. Confirm the public revision and exercise the affected workflows after recovery.",
              "", "This record covers this target only. Public revision verification does not establish authenticated learner behaviour."]
    return tag, title, "\n".join(lines) + "\n"


def publish(env):
    tag, title, body = prepare(env)
    sha = env["REVISION"]
    ref = "refs/tags/" + tag
    if run("git", "tag", "--list", tag):
        if run("git", "rev-parse", ref + "^{commit}") != sha:
            raise ValueError("Existing release tag points to different source")
        existing = json.loads(run("gh", "release", "view", tag, "--repo", REPO, "--json", "isDraft,url"))
        if existing["isDraft"]:
            raise ValueError("Existing release is a draft")
        return existing["url"]
    return run("gh", "release", "create", tag, "--repo", REPO, "--target", sha,
               "--title", title, "--notes-file", "-", input=body)


if __name__ == "__main__":
    link = publish(os.environ)
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as out:
        print(f"[Published deployment notes]({link})", file=out)
