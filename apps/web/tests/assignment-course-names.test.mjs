import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const assignmentPage = readFileSync(
  new URL('../app/orgs/[orgslug]/dash/assignments/page.tsx', import.meta.url),
  'utf8',
)

test('assignment rows wrap course names in compact and desktop layouts', () => {
  const courseNameSpans = [...assignmentPage.matchAll(/<span className='([^']*)'>\{course\.name\}<\/span>/g)]

  expect(courseNameSpans).toHaveLength(2)
  for (const [, className] of courseNameSpans) {
    expect(className).toContain('line-clamp-2')
    expect(className).toContain('break-words')
    expect(className).not.toContain('truncate')
  }
})
