"""Offline dashboard navigation for Studytomy Portal MCP.

Page templates mirror apps/web/lib/dashboard-menu-items.ts and the App Router.
They are display labels only. Each step is an operation name from the reviewed
catalogue. This module never sends requests, grants rights or executes a plan.
"""

import re
from dataclasses import dataclass

from scripts.studytomy_portal_catalog import catalog


@dataclass(frozen=True)
class Workflow:
    area: str
    page: str
    task: str
    steps: tuple[str, ...]
    notes: str
    blocked_reason: str | None


def _section(area, root):
    def row(page, task, steps="", *, notes="", blocked=None):
        return Workflow(area, root + page, task, tuple(steps.split()), notes, blocked)

    return row


_dash = _section("Dashboard", "/dash")
_courses = _section("Courses", "/dash/courses")
_course = _section("Courses", "/dash/courses/course/[courseuuid]/")
_library = _section("Library", "/dash/library")
_assignments = _section("Assignments", "/dash/assignments")
_assignment = _section("Assignments", "/dash/assignments/[assignmentuuid]?subpage=")
_paths = _section("Learning paths", "/dash/paths")
_path = _section("Learning paths", "/dash/paths/path/[pathuuid]/")
_communities = _section("Communities", "/dash/communities")
_community = _section("Communities", "/dash/communities/[communityuuid]/")
_podcasts = _section("Podcasts", "/dash/podcasts")
_podcast = _section("Podcasts", "/dash/podcasts/podcast/[podcastuuid]/")
_boards = _section("Boards", "/dash/boards")
_board = _section("Boards", "/dash/boards/[boarduuid]/")
_playgrounds = _section("Playgrounds", "/dash/playgrounds")
_users = _section("Users", "/dash/users/settings/")
_org = _section("Organization", "/dash/org/settings/")
_dev = _section("Developers", "/dash/developers/")
_staff = _section("Studytomy staff", "/studytomy/")
_syllabus = _section("Syllabus library", "/dash/studytomy/syllabus-library")
_family = _section("Family services", "/dash/studytomy/families")
_member = _section("Member account", "/account/")
_updates = _section("Courses", "/course/[courseuuid]")
_platform = _section("Platform administration", "/admin")

_EE = "Requires a licensed Enterprise feature outside the Community Edition API."
_EDITOR = "Use the native collaborative editor for live document synchronization."
_GROUP_ACCESS = "get_usergroups get_usergroupsby_resource add_resources_to_usergroup get_usergroupsby_resource"
_UPLOAD = "Select a file and SHA-256 from list_upload_files. Inspect the exact multipart field in describe_portal_operation."
_VERSION = "Preserve existing content and supply expected_current_version from the current activity."
_GROUP_REMOVE = "get_usergroupsby_resource delete_resources_from_usergroup get_usergroupsby_resource"

# The ordered rows are suggestions for a single task. Keep unrelated writes,
# removal and irreversible actions separate from setup and inspection.
# fmt: off
WORKFLOWS = (
    _dash("", "Review dashboard usage, recent courses and members", "get_org_usage get_course_by_orgslug get_org_users"),
    _dash("", "Send portal feedback with optional attachments", "submit_feedback",
          notes="Feedback and attached files may be forwarded to the configured monitoring service."),
    _dash("/onboarding", "Review launch readiness", "get_org_by_slug get_courses_count get_org_users",
          notes="Launch checklist preferences and dismissal are stored in the browser."),
    _courses("", "Create a private course with an optional thumbnail", "create_course get_course",
             notes="Use public=false. Include name, description and about. The optional file field is thumbnail."),
    _courses("", "Find courses by title or list the catalog", "search_courses get_course"),
    _courses("", "Save a course creation draft", "get_my_course_draft save_my_course_draft get_my_course_draft"),
    _courses("", "Upload draft cover image", "get_my_course_draft set_my_course_draft_thumbnail get_my_course_draft_thumbnail"),
    _courses("", "Clear the draft thumbnail", "get_my_course_draft clear_my_course_draft_thumbnail"),
    _courses("", "Discard a creation draft", "get_my_course_draft delete_my_course_draft"),
    _courses("", "Clone a course", "get_course clone_course get_course"),
    _courses("", "Import a course ZIP package", "analyze_import_package import_courses get_course",
             notes="Use the analyzed temp_id and selected course UUIDs. Check the returned import results before reading each new course."),
    _courses("", "Convert and import an LMS export", "list_lms_import_sources start_lms_import get_lms_import_status import_courses",
             notes="Poll the conversion status to completion. Review conversion warnings and select courses before importing."),
    _courses("/migrate", "Migrate multiple source files into a course", "upload_migration_files suggest_structure create_from_migration get_course",
             notes="Pass a list in files.files and review the proposed structure first."),
    _courses("", "Export a course backup", "get_course export_course"),
    _courses("", "Export a batch of courses", "get_course_by_orgslug export_courses_batch"),
    _courses("", "Plan a course with AI", "start_course_planning_session iterate_course_planning_session finalize_course_plan"),
    _course("general", "Edit course name, description, tags or learning outcomes", "get_course get_course_user_rights update_course get_course"),
    _course("general", "Upload a course thumbnail image or video", "get_course create_course_thumbnail get_course", notes=_UPLOAD),
    _course("general", "Publish, unpublish or change course visibility", "get_course get_course_user_rights update_course get_course",
            notes="Set published and public separately. Check lesson publication too. Managed releases require their own review."),
    _course("general", "Delete a course", "get_course delete_course"),
    _course("content", "Add a chapter and create a lesson", "get_course create_coursechapter create_activity get_activity"),
    _course("content", "Edit chapter details", "get_coursechapter update_coursechapter get_coursechapter"),
    _course("content", "Reorder chapters and activities", "get_chapter_by update_chapter_meta get_chapter_by"),
    _course("content", "Delete a chapter", "get_coursechapter delete_coursechapter"),
    _course("content", "Edit or publish an existing lesson", "get_editor_bootstrap update_activity get_activity", notes=_VERSION),
    _course("content", "Restore a previous lesson revision", "get_activity_versions get_activity_version restore_activity_version get_activity"),
    _course("content", "Delete a lesson", "get_activity delete_activity"),
    _course("content", "Upload a video into an existing lesson", "get_editor_bootstrap create_video_file_block update_activity get_activity",
            notes="For a supported lesson slot use upload_lesson_video when enabled. " + _VERSION),
    _course("content", "Insert an image in a lesson", "get_editor_bootstrap create_image_file_block update_activity get_activity", notes=_VERSION),
    _course("content", "Attach a PDF resource in a lesson", "get_editor_bootstrap create_pdf_file_block update_activity get_activity", notes=_VERSION),
    _course("content", "Insert audio in a lesson", "get_editor_bootstrap create_audio_file_block update_activity get_activity", notes=_VERSION),
    _course("content", "Upload a standalone video lesson", "get_chapter_by create_video_activity get_activity", notes=_UPLOAD),
    _course("content", "Replace a lesson video or change playback settings", "get_activity update_video_activity get_activity"),
    _course("content", "Add an external video lesson", "get_chapter_by create_external_video_activity get_activity"),
    _course("content", "Change an external video lesson", "get_activity update_external_video_activity get_activity"),
    _course("content", "Upload a video thumbnail poster", "get_activity upload_video_thumbnail get_activity"),
    _course("content", "Remove a video thumbnail", "get_activity remove_video_thumbnail"),
    _course("content", "Upload caption files and configure subtitles", "get_activity upload_video_captions configure_video_captions get_activity"),
    _course("content", "Generate and save video chapters", "get_activity generate_video_chapters save_video_chapters get_activity"),
    _course("content", "Upload a PDF lesson", "get_chapter_by create_documentpdf_activity get_activity"),
    _course("content", "Replace a lesson document", "get_activity update_documentpdf_activity get_activity"),
    _course("content", "Upload a SQLite database for a code block", "get_editor_bootstrap upload_sqlite_db"),
    _course("content", "Create a reusable editor template", "list_editor_templates create_editor_template list_editor_templates"),
    _course("content", "Edit an editor template", "list_editor_templates update_editor_template"),
    _course("content", "Delete an editor template", "list_editor_templates delete_editor_template"),
    _course("content", "Create an editor variable", "list_editor_variables create_editor_variable list_editor_variables"),
    _course("content", "Edit an editor variable", "list_editor_variables update_editor_variable"),
    _course("content", "Delete an editor variable", "list_editor_variables delete_editor_variable"),
    _course("content", "Preview dynamic content for learners", "get_dynamic_options list_dynamic_learners get_dynamic_preview get_dynamic_reach"),
    _course("content", "Generate a lesson from source material", "upload_source list_sources preview_lesson save_lesson",
            notes="Review the preview, references and rights before saving."),
    _course("content", "Generate a grounded quiz", "list_sources preview_quiz save_quiz"),
    _course("schedule", "Edit the drip release schedule", "get_course_drip_schedule update_course_drip_schedule get_course_drip_schedule"),
    _course("access", "Grant a user group course access", _GROUP_ACCESS),
    _course("access", "Remove group access to a course", _GROUP_REMOVE),
    _course("access", "Grant group access to a chapter", "list_chapter_usergroups add_chapter_usergroup list_chapter_usergroups"),
    _course("access", "Remove group access to a chapter", "list_chapter_usergroups remove_chapter_usergroup"),
    _course("access", "Grant group access to a lesson", "list_activity_usergroups add_activity_usergroup list_activity_usergroups"),
    _course("access", "Remove group access to a lesson", "list_activity_usergroups remove_activity_usergroup"),
    _course("access", "Enroll a learner and verify course access", "admin_get_user_by_email admin_enroll_user admin_check_course_access"),
    _course("access", "Enroll learners in bulk", "admin_bulk_enroll admin_list_course_enrollments"),
    _course("access", "Remove enrollments in bulk", "admin_list_course_enrollments admin_bulk_unenroll"),
    _course("contributors", "Add contributors in bulk", "get_course_contributors add_bulk_course_contributors get_course_contributors"),
    _course("contributors", "Edit contributor permissions", "get_course_contributors update_course_contributor get_course_contributors"),
    _course("contributors", "Remove contributors", "get_course_contributors remove_bulk_course_contributors"),
    _course("seo", "Edit course SEO metadata", "get_course update_course get_course_meta"),
    _course("certification", "Create a certificate", "get_certifications_by_course create_certification get_certification"),
    _course("certification", "Edit a certificate", "get_certification update_certification get_certification"),
    _course("certification", "Remove a certificate definition", "get_certification delete_certification"),
    _course("content-review", "Upload rights or accessibility evidence", "content_review_candidate upload_course_evidence verify_course_review_evidence"),
    _course("content-review", "Record a human course review decision", "content_review_candidate record_course_review"),
    _course("content-review", "Release an approved managed course", "content_review_candidate record_course_release verify_course_release"),
    _course("managed-certificates", "Issue an eligible managed certificate", "managed_certificate_workspace managed_certificate_eligibility issue_managed_certificate"),
    _course("managed-certificates", "Review a managed certificate change", "managed_certificate_workspace review_managed_certificate_change"),
    _course("adaptive", "Inspect adaptive curriculum coverage", "adaptive_configuration reviewed_course_curricula curriculum_coverage"),
    _course("adaptive", "Edit a curriculum draft for review", "adaptive_configuration update_curriculum_draft curriculum_review_snapshot"),
    _course("adaptive", "Assemble an exam paper for review", "exam_builder_options assemble_exam_paper preview_exam_paper"),
    _course("adaptive", "Draft a learner progress report", "list_report_learners create_report_draft read_staff_report_review"),
    _course("adaptive", "Publish an approved learner report", "read_staff_report_review list_report_recipients preview_report_recipient publish_report"),
    _course("analytics", "Read course statistics via the administration API", "admin_get_course_analytics"),
    _course("analytics", "Open the full course analytics dashboard", blocked=_EE),
    _updates("", "Post a course update announcement", "get_course_updates create_course_update get_course_updates"),
    _updates("", "Edit a course announcement", "get_course_updates update_course_update get_course_updates"),
    _updates("", "Remove a course announcement", "get_course_updates delete_course_update"),
    _library("", "Browse files, folders and resources", "get_org_root_items search_library"),
    _library("", "Upload a library file, image or video resource", "create_media get_media",
             notes="Use media_type=UPLOAD with files.file. Set folder_uuid for a target folder. New resources default to private."),
    _library("", "Add an embedded URL resource", "create_media get_media",
             notes="Use media_type=EMBED with a supported url and omit files."),
    _library("", "Edit a media resource", "get_media update_media get_media"),
    _library("", "Download a library file", "get_media serve_media_file"),
    _library("", "Create a private media share link", "get_media create_media_share_link"),
    _library("", "Delete a media file", "get_media delete_media"),
    _library("", "Create a library folder", "get_folders_by create_folder get_folder"),
    _library("", "Reorder library folders", "get_folders_by reorder_folders get_folders_by"),
    _library("", "Add existing content to the library root", "get_org_root_items add_org_root_content get_org_root_items"),
    _library("", "Remove content from the library root", "get_org_root_items remove_org_root_content"),
    _library("/folder/[folderid]", "Edit a folder", "get_folder update_folder get_folder"),
    _library("/folder/[folderid]", "Get the public library folder link", "get_folder",
             notes="Use get_portal_link with page=folder and ids.folder set to the folder UUID. The link preserves access restrictions."),
    _library("/folder/[folderid]", "Download folder or course assets", "get_folder",
             notes="Use get_portal_link with no page to list file kinds. For stored files, pass the kind, IDs and stored filename to download_portal_content when enabled."),
    _library("/folder/[folderid]", "Upload a folder thumbnail", "get_folder upload_folder_thumbnail get_folder"),
    _library("/folder/[folderid]", "Add existing files or resources to a folder", "search_library add_folder_content get_folder"),
    _library("/folder/[folderid]", "Move a resource between folders", "get_folder move_folder_content get_folder"),
    _library("/folder/[folderid]", "Reorder folder contents", "get_folder reorder_folder_content get_folder"),
    _library("/folder/[folderid]", "Remove a resource from a folder", "get_folder remove_folder_content get_folder"),
    _library("/folder/[folderid]", "Delete a folder", "get_folder delete_folder"),
    _library("/folder/[folderid]", "Grant group access to a folder", _GROUP_ACCESS),
    _assignments("", "Find assignments", "get_assignments read_assignment"),
    _assignments("", "Create an assignment and add a task", "create_assignments create_assignment_tasks read_assignment"),
    _assignment("editor", "Edit or publish an assignment", "read_assignment update_assignment read_assignment"),
    _assignment("editor", "Edit an assignment task", "read_assignment_tasks update_assignment_tasks read_assignment_tasks"),
    _assignment("editor", "Reorder tasks", "read_assignment_tasks reorder_assignment_tasks read_assignment_tasks"),
    _assignment("editor", "Upload a solution file", "read_assignment put_assignment_solution_file"),
    _assignment("editor", "Remove a solution file", "read_assignment delete_assignment_solution_file"),
    _assignment("editor", "Upload a reference file for a task", "read_assignment_tasks put_assignment_task_ref_file"),
    _assignment("editor", "Remove a task", "read_assignment_tasks delete_assignment_tasks"),
    _assignment("editor", "Delete an assignment", "read_assignment delete_assignment"),
    _assignment("submissions", "Review learner work and rubric evidence", "read_assignment_submissions read_user_assignment_submissions read_user_assignment_task_submissions"),
    _assignment("submissions", "Record an authorized final grade", "read_user_assignment_submissions final_grade_submission get_submission_grade",
                notes="Use the educator's reviewed grade and native grading contract."),
    _assignment("submissions", "Review assessment integrity concerns", "list_assessment_integrity_reviews read_assessment_integrity_review"),
    _assignment("submissions", "Grant an assessment retry", "assessment_review_evidence assessment_retry_grant"),
    _assignment("submissions", "Adjust an assessment deadline", "assessment_review_evidence assessment_deadline_adjustment"),
    _assignment("analytics", "Inspect submission data for assignment analytics", "read_assignment_submissions",
                notes="The browser calculates the charts from submissions."),
    _paths("", "List and create a learning path", "list_org_paths create_path get_path"),
    _path("general", "Edit or publish a learning path", "get_path update_path get_path"),
    _path("general", "Upload a path thumbnail", "get_path upload_path_thumbnail get_path"),
    _path("general", "Delete a learning path", "get_path delete_path"),
    _path("courses", "Choose and order courses in a path", "get_path get_course_by_orgslug set_path_courses get_path"),
    _path("certificate", "Configure path certificates", "get_path update_path get_path"),
    _path("learners", "List learners in a path", "get_path_learners"),
    _path("learners", "Revoke a path certificate", "get_path_learners revoke_path_certificate"),
    _path("learners", "Reinstate a path certificate", "get_path_learners reinstate_path_certificate"),
    _communities("", "List and create a community", "get_communities_by_org create_community get_community"),
    _community("general", "Edit a community", "get_community get_community_rights update_community get_community"),
    _community("general", "Delete a community", "get_community delete_community"),
    _community("thumbnail", "Upload a community thumbnail", "get_community update_community_thumbnail get_community"),
    _community("access", "Change community visibility", "get_community update_community get_community"),
    _community("access", "Grant group access to a community", _GROUP_ACCESS),
    _community("course", "Link a community to a course", "get_community_by_course link_community_to_course get_community_by_course"),
    _community("course", "Unlink a community from a course", "get_community_by_course unlink_community_from_course"),
    _community("moderation", "Change moderation settings", "get_community update_community get_community"),
    _community("moderation", "Pin a discussion", "get_discussions_by_community pin_discussion get_discussion"),
    _community("moderation", "Lock a discussion", "get_discussions_by_community lock_discussion get_discussion"),
    _community("moderation", "Remove a discussion comment", "get_comments_by_discussion delete_comment"),
    _podcasts("", "Create a podcast", "get_podcasts_orgslug create_podcast get_podcast"),
    _podcast("general", "Edit or publish a podcast", "get_podcast update_podcast get_podcast"),
    _podcast("general", "Upload a podcast cover image", "get_podcast update_podcast_thumbnail get_podcast"),
    _podcast("general", "Delete a podcast", "get_podcast delete_podcast"),
    _podcast("content", "Create an episode with audio and thumbnail", "get_podcast_episodes create_episode get_episode"),
    _podcast("content", "Edit or publish an episode", "get_episode update_episode get_episode"),
    _podcast("content", "Upload replacement episode audio", "get_episode upload_episode_audio get_episode"),
    _podcast("content", "Upload an episode thumbnail", "get_episode upload_episode_thumbnail get_episode"),
    _podcast("content", "Reorder episodes", "get_podcast_episodes reorder_episodes get_podcast_episodes"),
    _podcast("content", "Delete an episode", "get_episode delete_episode"),
    _podcast("distribution", "Get the public RSS feed link", "get_podcast",
             notes="Use get_portal_link with page=podcast_feed and ids.podcast set to the podcast UUID. Check publication first."),
    _podcast("distribution", "Submit the RSS feed to external platforms", blocked="Distribution requires the external provider's own submission process."),
    _boards("", "List and create a board", "get_boards_by_org create_board get_board"),
    _boards("", "Duplicate a board", "get_board duplicate_board get_board"),
    _boards("/[boarduuid]", "Edit the live board canvas", blocked=_EDITOR),
    _board("general", "Edit a board", "get_board update_board get_board"),
    _board("general", "Delete a board", "get_board delete_board"),
    _board("access", "Change board visibility", "get_board update_board get_board"),
    _board("access", "Grant group access to a board", _GROUP_ACCESS),
    _board("thumbnail", "Upload a board thumbnail", "get_board update_board_thumbnail get_board"),
    _board("members", "Add board members in bulk", "get_board_members add_board_members_batch get_board_members"),
    _board("members", "Remove a board member", "get_board_members remove_board_member get_board_members"),
    _playgrounds("", "List and create a playground", "list_org_playgrounds create_playground get_playground"),
    _playgrounds("", "Edit or publish a playground", "get_playground update_playground get_playground"),
    _playgrounds("", "Duplicate a playground", "get_playground duplicate_playground get_playground"),
    _playgrounds("", "Upload a playground thumbnail", "get_playground update_playground_thumbnail get_playground"),
    _playgrounds("", "Add group access to a playground", "get_playground_usergroups add_usergroup_to_playground get_playground_usergroups"),
    _playgrounds("", "Remove group access to a playground", "get_playground_usergroups remove_usergroup_from_playground"),
    _playgrounds("", "Delete a playground", "get_playground delete_playground"),
    _users("users", "Find organization members and inspect profiles", "get_org_users get_user_by_id"),
    _users("users", "Edit a member profile", "admin_get_user_by_email admin_update_user_profile"),
    _users("users", "Change a member role", "get_org_users get_roles_by_organization update_user_role get_org_users"),
    _users("users", "Export organization users", "export_org_users"),
    _users("users", "Remove one member", "get_org_users remove_user_from_org"),
    _users("users", "Remove selected users in bulk", "get_org_users remove_batch_users_from_org"),
    _users("users", "Inspect learner progress", "admin_get_user_enrollments admin_get_user_progress"),
    _users("users", "Reset learner progress", "admin_get_user_progress admin_reset_user_progress"),
    _users("add", "Invite users by email in a batch", "get_org_users_invites invite_batch_users get_org_users_invites"),
    _users("add", "Withdraw a pending invitation", "get_org_users_invites delete_org_users_invites"),
    _users("add", "Provision a new user without supplying a password", "admin_provision_user admin_get_user_by_email"),
    _users("roles", "Create a role", "get_roles_by_organization create_role get_role"),
    _users("roles", "Edit role permissions", "get_role update_role get_role"),
    _users("roles", "Delete a role", "get_role delete_role"),
    _users("usergroups", "Create a user group", "get_usergroups create_usergroup get_usergroup"),
    _users("usergroups", "Edit a user group", "get_usergroup update_usergroup get_usergroup"),
    _users("usergroups", "Add members to a user group", "get_users_linked_to_usergroup add_users_to_usergroup get_users_linked_to_usergroup"),
    _users("usergroups", "Remove members from a user group", "get_users_linked_to_usergroup delete_users_from_usergroup"),
    _users("usergroups", "Assign resources to a user group", "get_resources_linked_to_usergroup add_resources_to_usergroup get_resources_linked_to_usergroup"),
    _users("usergroups", "Remove resources from a user group", "get_resources_linked_to_usergroup delete_resources_from_usergroup"),
    _users("usergroups", "Delete a user group", "get_usergroup delete_usergroup"),
    _users("signups", "Change registration to open or invite only", "get_org_by_slug get_org_signup_mechanism get_org_by_slug",
           notes="get_org_signup_mechanism is a PUT that changes the policy."),
    _users("signups", "Edit custom signup fields", "get_org_by_slug update_org_signup_fields_config get_org_by_slug"),
    _users("signups", "Generate an invitation code", "get_invite_codes create_invite_code"),
    _users("signups", "Revoke an invitation code", "get_invite_codes delete_invite_code"),
    _users("sign-in", "Configure sign-in methods or central session sharing", "get_org_security_policy set_org_mfa_policy get_org_security_policy"),
    _users("two-factor", "Review two-factor authentication compliance", "org_mfa_compliance org_mfa_compliance_list"),
    _users("two-factor", "Change organization MFA policy", "get_org_security_policy set_org_mfa_policy get_org_security_policy"),
    _users("two-factor", "Reset a member's MFA", "org_mfa_compliance_list org_reset_member_mfa"),
    _users("audit-logs", "Browse audit logs", blocked=_EE),
    _dash("/users/analytics/[userId]", "Open individual user analytics", blocked=_EE),
    _org("general", "Edit organization name, details or contact information", "get_org_by_slug update_org get_org_by_uuid"),
    _org("general", "Change the email sender name", "get_org_by_slug update_org_email_sender_name_config"),
    _org("general", "Edit footer text", "get_org_by_slug update_org_footer_text_config"),
    _org("general", "Set the default language", "get_org_by_slug update_org_default_language_config"),
    _org("branding", "Upload a logo", "get_org_by_slug update_org_logo get_org_by_slug"),
    _org("branding", "Upload a square logo", "get_org_by_slug update_org_square_logo"),
    _org("branding", "Upload a favicon", "get_org_by_slug update_org_favicon"),
    _org("branding", "Change theme colors", "get_org_by_slug update_org_color_config"),
    _org("branding", "Change the theme font", "get_org_by_slug update_org_font_config"),
    _org("branding", "Upload the sign-in background and configure authentication branding", "upload_org_auth_background update_org_auth_branding_config"),
    _org("branding", "Edit social links", "get_org_by_slug update_org get_org_by_slug"),
    _org("branding", "Upload the organization thumbnail", "get_org_by_slug update_org_thumbnail"),
    _org("branding", "Upload and save preview images", "get_org_by_slug update_org_preview update_org"),
    _org("features", "Change an optional feature toggle", "get_plan_limits update_org_feature_toggle get_org_by_slug",
         notes="Only supported features within the current plan can be enabled."),
    _org("menu", "Edit navigation menu links", "get_org_by_slug update_org_menu_config get_org_by_slug"),
    _org("landing", "Edit the landing page", "get_org_by_slug update_org_landing get_org_by_slug"),
    _org("landing", "Upload a landing page asset and save the page", "get_org_by_slug upload_org_landing_content update_org_landing"),
    _org("learner-plans", "Configure learner plans and course access groups", "get_usergroups update_org_course_access_config get_org_by_slug"),
    _org("course-end", "Configure course completion behavior", "get_org_by_slug update_org_course_end_config"),
    _org("ai", "Review credits and configure organization AI", "get_org_ai_credits update_org_ai_config get_org_by_slug"),
    _org("analytics", "Configure organization analytics", blocked=_EE),
    _org("usage", "Inspect usage, active users and plan limits", "get_org_usage get_org_active_users get_plan_limits get_org_pack_summary"),
    _org("other", "Change the watermark", "get_org_by_slug update_org_watermark_config"),
    _org("other", "Change custom organization scripts", "get_org_by_slug update_org",
         notes="Subject to deployment, plan and domain restrictions."),
    _org("danger", "Remove all users from the organization", "get_org_by_slug remove_all_users_from_org"),
    _org("danger", "Wipe all organization content", "get_org_by_slug wipe_org_content"),
    _org("danger", "Delete the organization", "get_org_by_slug delete_org"),
    _dev("api", "List API tokens and inspect rights", "list_api_tokens get_api_token"),
    _dev("api", "Download the API access OpenAPI schema", "get_org_by_slug",
         notes="Check the target organization, then use download_api_access_schema when a download directory is configured."),
    _dev("api", "Create an API token", "create_api_token"),
    _dev("api", "Edit API token permissions", "get_api_token update_api_token get_api_token"),
    _dev("api", "Rotate an API token", "get_api_token regenerate_api_token"),
    _dev("api", "Revoke an API token", "get_api_token revoke_api_token"),
    _dev("automations", "Create a webhook endpoint", "list_webhook_events create_webhook_endpoint"),
    _dev("automations", "Edit a webhook endpoint", "list_webhook_endpoints get_webhook_endpoint update_webhook_endpoint"),
    _dev("automations", "Test a webhook and inspect delivery logs", "get_webhook_endpoint send_test_event get_webhook_deliveries"),
    _dev("automations", "Rotate a webhook signing secret", "get_webhook_endpoint regenerate_webhook_secret"),
    _dev("automations", "Delete a webhook endpoint", "get_webhook_endpoint delete_webhook_endpoint"),
    _dev("domains", "Add a custom domain and obtain DNS records", "list_custom_domains add_custom_domain get_domain_verification_info",
         notes="Apply the records separately at the DNS provider before verification."),
    _dev("domains", "Verify DNS and check domain SSL status", "get_custom_domain verify_custom_domain check_domain_ssl_status"),
    _dev("domains", "Delete a custom domain", "get_custom_domain delete_custom_domain"),
    _dev("seo", "Edit SEO metadata", "get_org_by_slug update_org_seo_config get_org_by_slug"),
    _dev("seo", "Upload an Open Graph image", "get_org_by_slug upload_org_og_image"),
    _dev("mcp", "List connected AI apps and MCP settings", "get_settings list_connections"),
    _dev("mcp", "Enable or disable MCP connections", "get_settings put_settings get_settings"),
    _dev("mcp", "Disconnect an MCP app", "list_connections delete_connection"),
    _dev("mcp", "Approve a connection, authorization or MCP write", blocked="Only a person in the native portal can grant consent or approve an MCP request."),
    _dev("sso", "Configure single sign-on", blocked=_EE),
    _dev("lti", "Configure LTI integrations", blocked=_EE),
    _dash("", "Find assigned Studytomy staff workspaces", "my_staff_workspaces"),
    _syllabus("", "Upload a syllabus source PDF", "syllabus_library_access upload_syllabus_source read_syllabus_pages"),
    _syllabus("", "Check and import a syllabus package", "syllabus_package_preflight import_syllabus_package",
              notes="Review the preflight results and pass the expected fingerprint to the import."),
    _syllabus("", "Review a syllabus source", "list_syllabus_sources read_syllabus_pages review_syllabus_source"),
    _syllabus("", "Retry indexing a source", "list_syllabus_sources retry_syllabus_index"),
    _syllabus("", "Revoke a source", "list_syllabus_sources revoke_syllabus_source"),
    _syllabus("", "Map a source to a curriculum", "read_package_mapping_candidates create_syllabus_mapping list_syllabus_mappings"),
    _syllabus("", "Review a syllabus mapping", "list_syllabus_mappings review_syllabus_mapping"),
    _syllabus("", "Revoke a syllabus mapping", "list_syllabus_mappings revoke_syllabus_mapping"),
    _family("", "Review family and guardian relationships", "list_family_review_queue get_relationship_for_review list_relationship_evidence"),
    _family("", "Create a pending learner profile", "create_learner_profile get_learner_profile"),
    _family("", "Upload learner eligibility evidence", "get_learner_profile upload_eligibility_evidence list_eligibility_evidence"),
    _family("", "Record the human eligibility decision", "get_learner_profile list_eligibility_evidence record_eligibility_decision"),
    _family("", "Activate a reviewed learner profile", "get_learner_profile activate_learner_profile"),
    _family("", "Upload evidence for a family relationship", "get_relationship_for_review upload_relationship_evidence list_relationship_evidence"),
    _family("", "Record a guardian relationship decision", "get_relationship_for_review decide_relationship_request"),
    _family("", "Restrict guardian authority", "get_relationship_for_review list_relationship_evidence restrict_relationship_authority"),
    _staff("policy-decisions", "Review current policies", "policy_workspace list_policies"),
    _staff("policy-decisions", "Propose a policy", "policy_workspace propose_policy"),
    _staff("policy-decisions", "Record an authorized policy approval", "policy_workspace approve_policy"),
    _staff("cases", "Assign a safeguarding case", "unassigned_cases case_summary assign_case"),
    _staff("cases", "Triage a safeguarding report", "safeguarding_triage submit_triage"),
    _staff("cases", "Upload safeguarding case evidence", "case_summary attach_case_evidence"),
    _staff("cases", "Update a safeguarding case status", "case_summary transition_case"),
    _staff("finance", "Review manual payment collections", "get_manual_reviews get_pending_manual_collections get_manual_attempt"),
    _staff("finance", "Review pending payment allocations", "get_pending_manual_allocations get_manual_attempt"),
    _staff("finance", "Inspect a refund request", "get_refund_request_review"),
    _staff("finance", "Review the pilot cash report", "get_pilot_cash_report"),
    _staff("privacy-reviews", "Review pending record requests", "list_pending_record_requests read_record_request_for_review get_record_request_decision_options"),
    _staff("privacy-reviews", "Upload record request evidence", "read_record_request_for_review upload_record_request_evidence"),
    _staff("privacy-reviews", "Record a privacy review decision", "read_record_request_for_review get_record_request_decision_options decide_record_request"),
    _staff("privacy-reviews", "Review and release a completion export", "preview_completion_export release_completion_export"),
    _staff("support-cases", "Open assigned support cases", "staff_support_queue staff_support_case"),
    _staff("support-cases", "Change support case status", "staff_support_case staff_support_transition"),
    _staff("support-cases", "Hand off a support case", "staff_support_case staff_support_handoff"),
    _staff("support-cases", "Inspect support operations", "staff_support_operating_report"),
    _member("general", "Update my own account details", "get_current_user update_user get_current_user",
            notes="Use the browser for changes that require personal re-authentication."),
    _member("general", "Upload my profile avatar", "get_current_user update_avatar_user get_current_user"),
    _member("security", "Change a password or enroll personal MFA", blocked="Complete personal account security checks directly in the browser."),
    _dash("/analytics", "Open the organization analytics dashboard", blocked=_EE),
    _dash("/atlas", "Open Atlas", blocked=_EE),
    _dash("/payments/overview", "Open the Enterprise payments dashboard", blocked=_EE),
    _dash("/live-sessions", "Manage live sessions", blocked=_EE),
    _dash("/live-sessions/settings", "Configure live session settings", blocked=_EE),
    _dash("/live-sessions/session/[sessionuuid]/[subpage]", "Edit a live session", blocked=_EE),
    _platform("", "Open the platform superadmin dashboard", blocked=_EE),
    _platform("/organizations", "Manage all tenants", blocked=_EE),
    _platform("/organizations/[orgId]", "Manage another tenant", blocked=_EE),
    _platform("/users", "Manage platform users across tenants", blocked=_EE),
    _platform("/developers", "Manage platform developer settings", blocked=_EE),
    _platform("/analytics", "Open platform analytics", blocked=_EE),
    _platform("/login", "Log in to the platform", blocked="Sign in through the native browser flow."),
)
# fmt: on


def _terms(text):
    # Treat common singular/plural and path spellings alike.
    words = re.findall(r"[a-z0-9]+", text.lower().replace("usergroup", "user group"))
    return {
        word[:-3] + "y" if word.endswith("ies") else word.removesuffix("s")
        for word in words
    }


def _describe(row, ops):
    actions = [ops[name] for name in row.steps]
    blocked = row.blocked_reason or next(
        (op.blocked_reason for op in actions if op.blocked_reason), None
    )
    if blocked:
        actions = []
    return {
        "area": row.area,
        "page": row.page,
        "task": row.task,
        "notes": row.notes,
        "steps": [op.name for op in actions],
        "admin_opt_in": [op.name for op in actions if op.admin_opt_in],
        "private_receipts": [op.name for op in actions if op.private_receipt],
        "blocked_reason": blocked,
    }


def search(query: str = "", offset: int = 0, limit: int = 10) -> dict:
    """Suggest named steps for a dashboard task. Native permissions still apply."""
    if (
        type(offset) is not int
        or type(limit) is not int
        or offset < 0
        or not 1 <= limit <= 50
    ):
        raise ValueError("Use a non-negative offset and a limit from 1 to 50.")
    ops = catalog()
    terms = _terms(query)
    matches = []
    for row in WORKFLOWS:
        title = _terms(row.task)
        area = _terms(row.area + " " + row.page)
        if terms <= title | area | _terms(" ".join(row.steps)):
            rank = (
                query.strip().lower() in row.steps,
                terms <= title | area,
                len(terms & title),
            )
            matches.append((rank, row))
    matches.sort(key=lambda match: match[0], reverse=True)
    end = offset + limit
    return {
        "total": len(matches),
        "items": [_describe(row, ops) for _, row in matches[offset:end]],
        "next_offset": end if end < len(matches) else None,
    }
