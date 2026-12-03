import { expect, test } from 'bun:test'
import { createInstance } from 'i18next'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import AdaptiveConfiguration, { CurriculumReviewDetails } from '../components/Studytomy/AdaptiveConfiguration'

const locale = createInstance()
await locale.init({ lng: 'en', resources: { en: { translation: {} } } })

const curriculum = {
  uuid: 'curriculum_synthetic',
  label: 'Synthetic Fractions',
  status: 'published',
  version: 2,
  curriculum_uuid: 'curriculum_synthetic',
  content_digest: 'a'.repeat(64),
}

function render(can_author, can_review, can_view_topic_timeline = false, can_review_reports = can_review,
  can_view_staff_mastery = can_view_topic_timeline) {
  return renderToStaticMarkup(React.createElement(
    I18nextProvider, { i18n: locale },
    React.createElement(AdaptiveConfiguration, {
      orgUuid: 'org_synthetic',
      courseUuid: 'course_synthetic',
      accessToken: 'synthetic-token',
      initial: {
        can_author, can_review, can_view_topic_timeline, can_review_reports, can_view_staff_mastery,
        curricula: [curriculum], concepts: [], items: [], diagnostics: [], activities: [],
      },
    }),
  ))
}

test('course authors can configure drafts and receive an accessible empty-pool message', () => {
  const markup = render(true, false)
  expect(markup).toContain('Save curriculum draft')
  expect(markup).toContain('Publish an original diagnostic item first.')
  expect(markup).toContain('name="mastery_policy_uuid"')
  expect(markup).toContain('role="status"')
  expect(markup).not.toContain('Approved review evidence reference')
})

test('review-only staff see the definition without authoring forms or credential data', () => {
  const markup = render(false, true)
  expect(markup).toContain('Synthetic Fractions')
  expect(markup).toContain('Open review')
  expect(markup).not.toContain('Save curriculum draft')
  expect(markup).not.toContain('synthetic-token')
})

test('assessment moderators with PDF scope can open the timeline and mastery lookups', () => {
  const markup = render(false, false, true)
  expect(markup).toContain('Reviewed PDF topic check timeline')
  expect(markup).toContain('View timeline')
  expect(markup).toContain('Synthetic Fractions')
  expect(markup).not.toContain('Progress report review')
  expect(markup).toContain('Learner mastery review')
})

test('staff scoped to progress reports can open their report workspace', () => {
  const markup = render(false, false, false, true)
  expect(markup).toContain('Progress report review')
  expect(markup).toContain('Synthetic Fractions')
  expect(markup).toContain('Find reports')
  expect(markup).not.toContain('Definitions and review')
  expect(markup).not.toContain('Tutor feedback review')
  expect(markup).not.toContain('Reviewed PDF topic check timeline')
})

test('curriculum review identifies current, changed and missing lesson mappings', () => {
  const stale = {
    concept_uuid: 'concept_fractions', course_uuid: 'course_synthetic',
    activity_uuid: 'activity_fractions', usage: 'teach',
  }
  const current = { ...stale, activity_uuid: 'activity_practice', usage: 'practice' }
  const markup = renderToStaticMarkup(React.createElement(
    I18nextProvider, { i18n: locale },
    React.createElement(CurriculumReviewDetails, {
      activities: [
        { uuid: stale.activity_uuid, name: 'Fractions lesson' },
        { uuid: current.activity_uuid, name: 'Fractions practice' },
      ],
      snapshot: {
        curriculum: {
          programme_metadata: {
            authority: 'Synthetic authority',
            syllabus_edition: 'Synthetic edition',
            effective_cohort: 'Synthetic cohort',
            effective_from: '2026-01-01',
            effective_until: '2026-12-31',
          },
        },
        source_reference: 'Synthetic curriculum reference',
        rights_reference: 'Synthetic rights reference',
        concepts: [
          { uuid: stale.concept_uuid, title: 'Fractions', objective: 'Name a fraction.' },
          { uuid: 'concept_decimals', title: 'Decimals', objective: 'Read a decimal.' },
          { uuid: 'concept_archived', title: 'Archived concept', archived: true },
        ],
        mappings: [stale, current],
        mapping_validation: {
          active_concepts: 2, concepts_with_current_mappings: 1, stale_mappings: [stale],
        },
      },
    }),
  ))
  expect(markup).toContain('1 of 2 concepts have a current lesson mapping.')
  expect(markup).toContain('Synthetic authority · Synthetic edition · Synthetic cohort')
  expect(markup).toContain('dateTime="2026-01-01"')
  expect(markup).toContain('dateTime="2026-12-31"')
  expect(markup).toContain('Update the flagged lesson mappings')
  expect(markup.match(/Lesson changed or unavailable/g)).toHaveLength(1)
  expect(markup).toContain('No lesson mapping')
  expect(markup).not.toContain('Archived concept')
})

test('the course dashboard includes a labelled staff report lookup without private report data', () => {
  const markup = render(false, true)
  expect(markup).toContain('Progress report review')
  expect(markup).toContain('Report reference')
  expect(markup).toContain('Learner reference')
  expect(markup).toContain('Find reports')
  expect(markup).not.toContain('Create report draft')
  expect(markup).toContain('name="report_reference"')
  expect(markup).not.toContain('Approve reviewed version')
  expect(markup).not.toContain('Withdraw report')
})

test('staff can open a learner-scoped feedback lookup before any review controls appear', () => {
  const markup = render(false, true)
  expect(markup).toContain('Tutor feedback review')
  expect(markup).toContain('name="learner"')
  expect(markup).toContain('Load feedback')
  expect(markup).not.toContain('Record review')
  expect(markup).not.toContain('synthetic-token')
})

test('staff mastery review requires a published revision and a preview before repair', () => {
  const markup = render(false, false, false, false, true)
  expect(markup).toContain('Learner mastery review')
  expect(markup).toContain('Choose a published revision')
  expect(markup).toContain('Load mastery')
  expect(markup).not.toContain('Rebuild projection from evidence')
  expect(render(false, true)).not.toContain('Learner mastery review')
})
