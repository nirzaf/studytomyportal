"""English nudge copy: the source text every other locale translates from."""

STRINGS: dict[str, str] = {
    "nudge.common.unsubscribe": "Unsubscribe from these emails",
    "nudge.common.footer": "You're receiving this because you're an admin of {org_name}.",

    # Stat-strip labels. A label beside a bare number needs no plural
    # agreement, which is why the figures are not written into prose.
    "nudge.stat.courses": "Courses",
    "nudge.stat.chapters": "Chapters",
    "nudge.stat.lessons": "Lessons",
    "nudge.stat.members": "Members",
    "nudge.stat.learners": "Learners",
    "nudge.stat.completed": "Completed",

    # -- activation --------------------------------------------------------
    "nudge.activation.first_course_d1.subject": "Your first course on {org_name}",
    "nudge.activation.first_course_d1.heading": "Ready when you are",
    "nudge.activation.first_course_d1.body": "Start with one topic and a few lessons for {org_name}. You can add more chapters later.",
    "nudge.activation.first_course_d1.cta": "Create your first course",

    "nudge.activation.come_back_d2.subject": "Picking up where you left off",
    "nudge.activation.come_back_d2.heading": "Your setup is still waiting",
    "nudge.activation.come_back_d2.body": "Ready to continue setting up {org_name}? Open your dashboard and choose a topic for your first course.",
    "nudge.activation.come_back_d2.cta": "Go to your dashboard",

    "nudge.activation.ai_course_help_d4.subject": "The blank page is the hard part",
    "nudge.activation.ai_course_help_d4.heading": "Draft an outline with AI",
    "nudge.activation.ai_course_help_d4.body": "If AI course creation is available for {org_name}, describe your topic to draft an outline. Check the content for accuracy before publishing.",
    "nudge.activation.ai_course_help_d4.cta": "Open courses",

    "nudge.activation.import_existing_d5.subject": "Bring what you already have",
    "nudge.activation.import_existing_d5.heading": "You don't have to start from scratch",
    "nudge.activation.import_existing_d5.body": "If you already have course materials, check which formats you can import into {org_name}.",
    "nudge.activation.import_existing_d5.cta": "View import options",

    "nudge.activation.setup_checklist_d7.subject": "A checklist for your first course",
    "nudge.activation.setup_checklist_d7.heading": "A short checklist",
    "nudge.activation.setup_checklist_d7.body": "Use the setup checklist to prepare your first course for {org_name}.",
    "nudge.activation.setup_checklist_d7.cta": "Open the checklist",

    "nudge.activation.whats_blocking_d14.subject": "What got in the way?",
    "nudge.activation.whats_blocking_d14.heading": "Can we ask what stopped you?",
    "nudge.activation.whats_blocking_d14.body": "What would help you create your first course for {org_name}? If you need help, contact support and describe the step you reached.",

    "nudge.activation.last_call_d30.subject": "Last setup reminder for {org_name}",
    "nudge.activation.last_call_d30.heading": "Your last setup reminder",
    "nudge.activation.last_call_d30.body": "This is the final reminder in our setup series. To continue setting up {org_name}, open your dashboard.",
    "nudge.activation.last_call_d30.cta": "Open your dashboard",

    # -- content -----------------------------------------------------------
    "nudge.content.course_no_chapter_d1.subject": "{course_name} needs its first chapter",
    "nudge.content.course_no_chapter_d1.heading": "Add your first chapter",
    "nudge.content.course_no_chapter_d1.body": "Use chapters to organise the lessons in {course_name}. Try starting with one chapter per topic.",
    "nudge.content.course_no_chapter_d1.cta": "Add a chapter",

    "nudge.content.chapter_no_activity_d1.subject": "Add your first lesson to {course_name}",
    "nudge.content.chapter_no_activity_d1.heading": "The chapters are ready",
    "nudge.content.chapter_no_activity_d1.body": "Choose a chapter in {course_name} and add a lesson, such as a worked example, a video or a quiz.",
    "nudge.content.chapter_no_activity_d1.cta": "Add a lesson",

    "nudge.content.activity_unpublished_d2.subject": "Your lessons in {course_name} aren't visible yet",
    "nudge.content.activity_unpublished_d2.heading": "The lessons are still hidden",
    "nudge.content.activity_unpublished_d2.body": "Review the lessons in {course_name} and publish those that are ready. Check that the course is published and that the intended learners have access.",
    "nudge.content.activity_unpublished_d2.cta": "Review lessons",

    "nudge.content.course_draft_d3.subject": "{course_name} is still a draft",
    "nudge.content.course_draft_d3.heading": "Review your draft of {course_name}",
    "nudge.content.course_draft_d3.body": "Before publishing {course_name}, check the course details, lesson visibility and access settings.",
    "nudge.content.course_draft_d3.cta": "Review course settings",

    "nudge.content.course_draft_d10.subject": "{course_name} has been a draft for a while",
    "nudge.content.course_draft_d10.heading": "Is your course ready for learners?",
    "nudge.content.course_draft_d10.body": "Review {course_name} before publishing. Make sure the lessons you want learners to see are published too.",
    "nudge.content.course_draft_d10.cta": "Review course settings",

    "nudge.content.thin_course_d5.subject": "{course_name} could use a little more",
    "nudge.content.thin_course_d5.heading": "Choose the next lesson",
    "nudge.content.thin_course_d5.body": "What should learners be able to do after studying {course_name}? Consider adding a worked example or a practice question.",
    "nudge.content.thin_course_d5.cta": "Add more lessons",

    "nudge.content.assignment_no_submissions_d5.subject": "No submissions yet in {org_name}",
    "nudge.content.assignment_no_submissions_d5.heading": "Nobody has handed anything in",
    "nudge.content.assignment_no_submissions_d5.body": "You set up an assignment in {org_name} but nothing has been submitted. It's worth checking that it's published and that your learners can reach the course it belongs to.",
    "nudge.content.assignment_no_submissions_d5.cta": "Open your dashboard",

    # -- audience ----------------------------------------------------------
    "nudge.audience.published_no_members_d1.subject": "Who should have access to {course_name}?",
    "nudge.audience.published_no_members_d1.heading": "Time to invite someone",
    "nudge.audience.published_no_members_d1.body": "Before inviting learners to {org_name}, check that {course_name} and the lessons you want to share are published and accessible.",
    "nudge.audience.published_no_members_d1.cta": "Invite learners",

    "nudge.audience.published_no_members_d7.subject": "Invite learners to {course_name}",
    "nudge.audience.published_no_members_d7.heading": "Check who can join",
    "nudge.audience.published_no_members_d7.body": "Check the access settings for {course_name}, then invite the intended learners to {org_name}.",
    "nudge.audience.published_no_members_d7.cta": "Invite people",

    "nudge.audience.members_no_enrollment_d3.subject": "Your learners haven't started yet",
    "nudge.audience.members_no_enrollment_d3.heading": "Help learners get started",
    "nudge.audience.members_no_enrollment_d3.body": "People have joined {org_name}, but no course starts have been recorded. Check that learners have access and share a link to the course.",
    "nudge.audience.members_no_enrollment_d3.cta": "See your members",

    "nudge.audience.share_public_page_d14.subject": "Check your course page before sharing it",
    "nudge.audience.share_public_page_d14.heading": "Review the course link",
    "nudge.audience.share_public_page_d14.body": "Before sharing {course_name}, check that the link opens the right course and that your intended learners can access its lessons.",
    "nudge.audience.share_public_page_d14.cta": "View course page",

    "nudge.audience.stalled_learners_d14.subject": "Check in with learners",
    "nudge.audience.stalled_learners_d14.heading": "Help learners continue",
    "nudge.audience.stalled_learners_d14.body": "There are unfinished courses in {org_name} with no recent progress recorded. Ask learners whether they need help with a particular topic or access to a lesson.",
    "nudge.audience.stalled_learners_d14.cta": "Open your dashboard",

    # -- monetization ------------------------------------------------------
    "nudge.monetization.course_limit_d1.subject": "You've reached the course limit on the {plan_name} plan",
    "nudge.monetization.course_limit_d1.heading": "You've reached the course limit",
    "nudge.monetization.course_limit_d1.body": "{org_name} has reached the course limit on the {plan_name} plan. Check the course limit on {next_plan} before deciding whether to change plans.",
    "nudge.monetization.course_limit_d1.cta": "Open organisation settings",

    "nudge.monetization.member_limit_near.subject": "You're close to the member limit on {plan_name}",
    "nudge.monetization.member_limit_near.heading": "Nearly at the member limit",
    "nudge.monetization.member_limit_near.body": "{org_name} is close to the member limit on the {plan_name} plan. Check how many members {next_plan} allows before changing plans.",
    "nudge.monetization.member_limit_near.cta": "Open organisation settings",

    "nudge.monetization.ai_credits_low.subject": "Your AI credits are nearly used up",
    "nudge.monetization.ai_credits_low.heading": "Running low on AI credits",
    "nudge.monetization.ai_credits_low.body": "{org_name} has used most of the AI credits included with the {plan_name} plan. Check the allowance on {next_plan} before changing plans.",
    "nudge.monetization.ai_credits_low.cta": "Open organisation settings",

    "nudge.monetization.upgrade_recap_d21.subject": "Would {next_plan} suit {org_name}?",
    "nudge.monetization.upgrade_recap_d21.heading": "Review your options",
    "nudge.monetization.upgrade_recap_d21.body": "Compare the features and limits of {plan_name} and {next_plan} to see which suits {org_name}.",
    "nudge.monetization.upgrade_recap_d21.cta": "Open organisation settings",

    # -- dormancy ----------------------------------------------------------
    "nudge.dormancy.no_login_14d.subject": "{org_name} has been quiet",
    "nudge.dormancy.no_login_14d.heading": "It's been a couple of weeks",
    "nudge.dormancy.no_login_14d.body": "Open your dashboard to review recent activity in {org_name} and decide what to work on next.",
    "nudge.dormancy.no_login_14d.cta": "Open your dashboard",

    "nudge.dormancy.no_login_30d.subject": "Ready to return to {org_name}?",
    "nudge.dormancy.no_login_30d.heading": "It's been a few weeks",
    "nudge.dormancy.no_login_30d.body": "Visit your dashboard to review the courses in {org_name} and choose where to continue.",
    "nudge.dormancy.no_login_30d.cta": "Open your dashboard",

    "nudge.dormancy.no_login_60d.subject": "Last reminder in this series for {org_name}",
    "nudge.dormancy.no_login_60d.heading": "A final reminder for now",
    "nudge.dormancy.no_login_60d.body": "This is the final reminder in this series. You can open your dashboard to review the courses in {org_name}.",
    "nudge.dormancy.no_login_60d.cta": "Open your dashboard",

    "nudge.dormancy.winback_q.subject": "Revisit your courses in {org_name}",
    "nudge.dormancy.winback_q.heading": "Ready to continue?",
    "nudge.dormancy.winback_q.body": "Take a look at the courses in {org_name}. Are there any lessons you would like to update?",
    "nudge.dormancy.winback_q.cta": "Take a look",

    # -- milestone ---------------------------------------------------------
    "nudge.milestone.first_course_published.subject": "Review {course_name} before inviting learners",
    "nudge.milestone.first_course_published.heading": "You published your first course",
    "nudge.milestone.first_course_published.body": "Before inviting learners, check whether {course_name} is the course you want to share and whether its lessons are available.",
    "nudge.milestone.first_course_published.cta": "Invite your first learners",

    "nudge.milestone.first_learner_enrolled.subject": "Is {course_name} ready for new learners?",
    "nudge.milestone.first_learner_enrolled.heading": "Your first learner is in",
    "nudge.milestone.first_learner_enrolled.body": "Someone has started a course in {org_name} for the first time. Check that learners can find the next lesson.",
    "nudge.milestone.first_learner_enrolled.cta": "Open your dashboard",

    "nudge.milestone.first_completion.subject": "Someone finished a course in {org_name}",
    "nudge.milestone.first_completion.heading": "A learner has completed a course",
    "nudge.milestone.first_completion.body": "A learner has completed a course in {org_name}. Consider asking which lessons helped and what they would like to study next.",
    "nudge.milestone.first_completion.cta": "Open your dashboard",

    # -- reactivation ------------------------------------------------------
    "nudge.reactivation.opener.subject": "Return to {org_name}",
    "nudge.reactivation.opener.heading": "Ready to continue?",
    "nudge.reactivation.opener.body": "Open your dashboard to review the courses in {org_name} and choose what to work on next.",
    "nudge.reactivation.opener.cta": "Open your dashboard",
    "nudge.reactivation.whats_changed.subject": "Review your courses on Studytomy Portal",
    "nudge.reactivation.whats_changed.heading": "Check your course content",
    "nudge.reactivation.whats_changed.body": "Review the courses in {org_name}. Check that the examples are current and that learners can access the lessons they need.",
    "nudge.reactivation.whats_changed.cta": "Open your dashboard",
    "nudge.reactivation.need_a_hand.subject": "Need a hand getting back into {org_name}?",
    "nudge.reactivation.need_a_hand.heading": "Is there something in the way?",
    "nudge.reactivation.need_a_hand.body": "If you need help returning to {org_name}, contact support and describe the step you reached. Keep passwords and sign-in codes private.",
    "nudge.reactivation.closing.subject": "Last reminder in this series for {org_name}",
    "nudge.reactivation.closing.heading": "We'll stop here",
    "nudge.reactivation.closing.body": "This is the final email in this series. To return to {org_name}, open your dashboard.",
    "nudge.reactivation.closing.cta": "Open your dashboard",
}
