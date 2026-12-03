import { expect, mock, test } from 'bun:test'
import { Window } from 'happy-dom'
import { createInstance } from 'i18next'
import React, { act } from 'react'
import { I18nextProvider } from 'react-i18next'
import english from '../locales/en.json'

const task = { assignmentTask: { contents: { questions: [
  { questionUUID: 'question_empty', questionText: 'Legacy question', options: [] },
] } } }
const assignment = {}
const dispatch = () => {}
const queryClient = {}

mock.module('@components/Contexts/Assignments/AssignmentsTaskContext', () => ({
  useAssignmentsTask: () => task,
  useAssignmentsTaskDispatch: () => dispatch,
}))
mock.module('@components/Contexts/Assignments/AssignmentContext', () => ({ useAssignments: () => assignment }))
mock.module('@components/Contexts/Assignments/AssignmentSubmissionContext', () => ({
  useAssignmentSubmission: () => null,
  useAssignmentTaskSubmissions: () => null,
}))
mock.module('@components/Contexts/LHSessionContext', () => ({ useLHSession: () => null }))
mock.module('@components/Objects/Activities/Assignment/AssignmentBoxUI', () => ({
  default: ({ children }) => children,
}))
mock.module('@services/courses/assignments', () => ({
  getAssignmentTask: mock(), getAssignmentTaskSubmissionsUser: mock(),
  handleAssignmentTaskSubmission: mock(), updateAssignmentTask: mock(),
}))
mock.module('@tanstack/react-query', () => ({ useQueryClient: () => queryClient }))

test('teacher can focus Add answer, recover an empty quiz question and stop at five options', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  const globals = { window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true }
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const { default: TaskQuizObject } = await import('../app/orgs/[orgslug]/dash/assignments/[assignmentuuid]/_components/TaskEditor/Subs/TaskTypes/TaskQuizObject')
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: english } } })
  const root = createRoot(dom.document.body)
  try {
    await act(async () => root.render(React.createElement(I18nextProvider, { i18n },
      React.createElement(TaskQuizObject, { view: 'teacher' }),
    )))
    const add = [...dom.document.querySelectorAll('button')].find(button => button.textContent.trim() === 'Add Answer')
    expect(add).toBeDefined()
    expect(add.type).toBe('button')
    add.focus()
    expect(dom.document.activeElement).toBe(add)
    expect(dom.document.querySelectorAll('input[placeholder="Option"]')).toHaveLength(0)
    for (let count = 1; count <= 5; count++) {
      await act(async () => add.click())
      expect(dom.document.querySelectorAll('input[placeholder="Option"]')).toHaveLength(count)
    }
    expect(add.disabled).toBe(true)
    await act(async () => add.click())
    expect(dom.document.querySelectorAll('input[placeholder="Option"]')).toHaveLength(5)
  } finally {
    await act(async () => root.unmount())
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
})
