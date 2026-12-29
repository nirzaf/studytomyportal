import { test, expect } from 'bun:test'
import { policy } from '../components/Studytomy/Tomy/policy'
const normal = {mode:'guided', assistance_status:'available', actions:['explain','deepen_topic','check_understanding']}
test('an absent or restricted tutor policy cannot fall back to chat', () => {
  for (const value of [undefined, {}, { mode:'unavailable' }, { ...normal, reason:'assessment_in_progress' },
    {...normal,remaining_turns:0}, {mode:'legacy',practice_attempt_uuid:'active'}, {mode:'legacy',assistance_status:'reviewed_only'},
    {...normal,assistance_status:'exhausted'}, {...normal, actions:[]}, {...normal, actions:['arbitrary']}]) expect(policy(value)).toBeNull()
  expect(policy({mode:'legacy'})).toEqual({mode:'legacy'})
})
test('Tomy offers only the allowed tutor actions for this attempt', () => {
  expect(policy(normal).labels).toHaveLength(3)
  expect(policy({...normal, assistance_status:'reviewed_only'}).labels).toEqual(['Explain the lesson','Check my understanding'])
  expect(policy({...normal, practice_attempt_uuid:'active', actions:['hint','explain']}).labels).toEqual(['Get a reviewed hint'])
})

import { nextSession, dueSoon, feedbackPrompt } from '../components/Studytomy/Tomy/learning'
import { tutorScopeKey } from '../lib/auth/tutorScope'

test('prerequisites come from the released study sequence and cannot unlock a lesson', () => {
  const lesson = { activity_uuid:'fractions', available:true, format:'text' }
  const locked = { activity_uuid:'assignment', available:false, format:'text' }
  const done = { activity_uuid:'whole', available:true, format:'text', completion:{ activity_completed:true } }
  const index = { lessons:[done, locked, lesson] }
  expect(nextSession(index).completed).toBe(1)
  expect(nextSession(index,{lesson:locked,reason:'review_due'}).next).toBe(lesson)
  expect(nextSession(index,{lesson:done,reason:'review_due'}).next).toBe(done)
  expect(nextSession({...index,requires_first_use:true}).next).toBeUndefined()
  const due = {availability:'ready', deadline:'2028-06-12T12:00:00Z'}
  expect(dueSoon({ assessments:[due,{...due,submission_status:'graded'},{...due,availability:'closed'},{...due,deadline:'bad'}]},0)).toEqual([due])
  expect(feedbackPrompt('Check your units')).toContain('unit')
  expect(feedbackPrompt('unclear')).not.toContain('unclear')
})
test('policy refresh is partitioned by learner, organisation, activity and release', () => {
  const base=tutorScopeKey('u','o','a')
  expect(base).toBe(JSON.stringify(['u','o','a',null,null]))
  expect(new Set([base, tutorScopeKey('v','o','a'), tutorScopeKey('u','p','a'),tutorScopeKey('u','o','b'),
    tutorScopeKey('u','o','a',{course_uuid:'c',course_release_uuid:'r'})]).size).toBe(5)
})
