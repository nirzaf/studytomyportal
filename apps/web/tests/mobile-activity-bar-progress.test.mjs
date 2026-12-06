import { expect, mock, test } from 'bun:test'
import fs from 'node:fs'
import path from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const icon = ({ size, className }) => createElement('svg', { width: size, className, 'aria-hidden': true })

mock.module('next/link', () => ({
  default: ({ href, children, ...props }) => createElement('a', { href, ...props }, children),
}))
mock.module('next/navigation', () => ({ useRouter: () => ({ push: () => {} }) }))
mock.module('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, values) => {
      if (key === 'courses.activity_completion_progress') return 'Course activity completion'
      if (key === 'courses.activities_completed_of') {
        return `${values.completed} of ${values.total} activities completed`
      }
      return key
    },
  }),
}))
mock.module('@components/ui/dialog', () => ({
  Dialog: ({ open, children }) => open ? createElement('div', null, children) : null,
  DialogContent: ({ children, ...props }) => createElement('div', props, children),
  DialogTitle: ({ children, ...props }) => createElement('h2', props, children),
}))
mock.module('@phosphor-icons/react', () => ({
  CaretLeft: icon,
  CaretRight: icon,
  ListBullets: icon,
  CheckCircle: icon,
  Circle: icon,
  Flag: icon,
}))
mock.module('@services/config/config', () => ({ getUriWithOrg: (orgslug) => `/orgs/${orgslug}` }))

const { default: MobileActivityBar } = await import('../components/Pages/Activity/MobileActivityBar')

test('mobile reader exposes bounded course completion through an accessible progress bar', () => {
  const markup = renderToStaticMarkup(createElement(MobileActivityBar, {
    course: {
      course_uuid: 'course_one',
      chapters: [{
        id: 10,
        activities: [
          { id: 1, activity_uuid: 'activity_one', name: 'First activity' },
          { id: 2, activity_uuid: 'activity_two', name: 'Second activity' },
        ],
      }],
    },
    currentActivityId: 'activity_two',
    orgslug: 'classroom',
    trailData: {
      runs: [{
        course: { course_uuid: 'course_one' },
        steps: [
          { activity_id: 1, complete: true },
          { activity_id: 900, complete: true },
        ],
      }],
    },
  }))

  expect(markup).toContain('role="progressbar"')
  expect(markup).toContain('aria-label="Course activity completion"')
  expect(markup).toContain('aria-valuenow="50"')
  expect(markup).toContain('aria-valuetext="1 of 2 activities completed"')
  expect(markup).toContain('style="width:50%"')
})

test('course completion progress labels are translated in English and Arabic', () => {
  const webRoot = path.resolve(import.meta.dirname, '..')
  const english = JSON.parse(fs.readFileSync(path.join(webRoot, 'locales/en.json'), 'utf8'))
  const arabic = JSON.parse(fs.readFileSync(path.join(webRoot, 'locales/ar.json'), 'utf8'))

  expect(english.courses.activity_completion_progress).toBe('Course activity completion')
  expect(english.courses.activities_completed_of).toBe('{{completed}} of {{total}} activities completed')
  expect(arabic.courses.activity_completion_progress).toBeString()
  expect(arabic.courses.activities_completed_of).toBeString()
})
