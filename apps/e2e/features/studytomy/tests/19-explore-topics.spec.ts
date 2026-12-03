import { test, expect } from '../../../core/fixtures'
import { API_URL, BASE_URL, ORG_SLUG } from '../../../core/instance'
import { STUDENT_STATE } from '../../../core/sharedAuth'

test.use({ storageState: STUDENT_STATE, viewport: { width: 390, height: 844 } })

function syntheticPdf(): Buffer {
  const stream = 'BT /F1 12 Tf 48 740 Td (Synthetic PDF navigation fixture) Tj ET\n'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream, 'ascii')} >>\nstream\n${stream}endstream`,
  ]
  const parts: Buffer[] = [Buffer.from('%PDF-1.4\n% synthetic fixture\n', 'ascii')]
  const offsets = [0]
  let cursor = parts[0].length
  objects.forEach((object, index) => {
    offsets.push(cursor)
    const part = Buffer.from(`${index + 1} 0 obj\n${object}\nendobj\n`, 'ascii')
    parts.push(part)
    cursor += part.length
  })
  const xrefOffset = cursor
  parts.push(Buffer.from([
    'xref', `0 ${objects.length + 1}`, '0000000000 65535 f ',
    ...offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n `),
    'trailer', `<< /Size ${objects.length + 1} /Root 1 0 R >>`, 'startxref', String(xrefOffset), '%%EOF', '',
  ].join('\n'), 'ascii'))
  return Buffer.concat(parts)
}

const curriculum = {
  uuid: 'e2e-curriculum-chemistry-12', curriculum_key: 'chemistry-12', revision: 1,
  subject: 'Chemistry', level: 'Grade 12', language: 'English', jurisdiction: 'Sri Lanka', status: 'published',
}

function groundedResult() {
  return {
    status: 'grounded_answer',
    explanation: 'Electrolysis uses electricity to drive a chemical change.',
    answer_blocks: [{
      text: 'An electric current drives a chemical change in an electrolyte.',
      citations: [1],
      evidence_quote: 'An electric current causes chemical change in an electrolyte.',
      kind: 'teaching',
    }],
    sources: [{
      reference: 1, source_uuid: 'e2e-source', version_uuid: 'e2e-source-version',
      title: 'Chemistry Resource Book', publisher: 'Synthetic fixture', version_number: 1,
      source_revision: '1', source_type: 'resource_book', jurisdiction: 'Sri Lanka',
      grade: '12', subject: 'Chemistry', syllabus_edition: 'Synthetic', page: 1,
      excerpt: 'An electric current causes chemical change in an electrolyte.',
      pdf_url: '/synthetic.pdf', coverage: 'supplementary',
    }],
    coverage: 'supplementary', selected_curriculum_uuid: curriculum.uuid,
    selected_curriculum_label: 'Chemistry · Grade 12', ai_unavailable_reason: null,
  }
}

test('learner explores approved sources, keeps curriculum separate from scope, follows citations, and handles revocation', async ({ page }) => {
  const topicRequests: Record<string, unknown>[] = []
  let pdfRevoked = false
  let pdfUnavailable = true

  await page.route(`${API_URL}/studytomy/orgs/**/explore/curricula`, async (route) => {
    await route.fulfill({ json: [curriculum] })
  })
  await page.route(`${API_URL}/studytomy/orgs/**/explore/topics`, async (route) => {
    const body = route.request().postDataJSON() as Record<string, unknown>
    topicRequests.push(body)
    if (String(body.query).toLowerCase().includes('unsupported')) {
      await route.fulfill({ json: {
        ...groundedResult(), status: 'insufficient_evidence', explanation: null,
        answer_blocks: [], sources: [], coverage: 'unverified', ai_unavailable_reason: null,
      } })
      return
    }
    await route.fulfill({ json: groundedResult() })
  })
  await page.route(/\/syllabus-sources\/[^/]+\/pdf(?:\?.*)?$/, async (route) => {
    if (pdfRevoked) {
      await route.fulfill({ status: 409, json: { detail: 'The approved source is no longer available.' } })
      return
    }
    if (pdfUnavailable) {
      pdfUnavailable = false
      await route.fulfill({ status: 503 })
      return
    }
    await route.fulfill({ status: 200, contentType: 'application/pdf', body: syntheticPdf() })
  })

  await page.goto(`${BASE_URL}/orgs/${ORG_SLUG}/explore`)
  await expect(page.getByRole('heading', { name: 'Learn from approved sources' })).toBeVisible()
  await page.getByLabel('Topic or question').fill('Explain electrolysis in simple words')
  await page.getByRole('button', { name: 'Explore topic' }).click()
  await expect(page.getByRole('heading', { name: 'Chemistry Resource Book' })).toBeVisible()
  await expect(page.getByText('page 1', { exact: false })).toBeVisible()
  await expect(page.getByText('Source-grounded explanation')).toBeVisible()
  await page.getByRole('link', { name: '[1]' }).click()
  await expect(page).toHaveURL(/#source-1$/)
  await expect(page.locator('#source-1')).toBeVisible()

  const syllabusContext = page.getByRole('combobox', { name: 'Syllabus context' })
  await syllabusContext.click()
  await page.getByRole('option', { name: /Chemistry · Grade 12/ }).click()
  await expect(page.getByRole('region', { name: 'Topic results' })).toHaveCount(0)
  await expect(page.getByRole('combobox', { name: 'Search scope' })).toHaveText('All approved resources')

  await page.getByRole('button', { name: 'Explore topic' }).click()
  await expect(page.getByRole('heading', { name: 'Chemistry Resource Book' })).toBeVisible()
  expect(topicRequests.at(-1)).toMatchObject({
    selected_curriculum_uuid: curriculum.uuid,
    search_scope: 'all_approved',
  })

  await page.getByRole('button', { name: /Ask a follow-up using these/ }).click()
  await expect(page.getByText(/Follow-up searches only 1 selected approved source version/)).toBeVisible()
  await page.getByLabel('Topic or question').fill('Why does it need an electric current?')
  await page.getByRole('button', { name: 'Explore topic' }).click()
  expect(topicRequests.at(-1)).toMatchObject({
    context_question: 'Explain electrolysis in simple words',
    source_version_uuids: ['e2e-source-version'],
  })

  const searchScope = page.getByRole('combobox', { name: 'Search scope' })
  await searchScope.click()
  await page.getByRole('option', { name: 'This subject across grades' }).click()
  await expect(page.getByRole('region', { name: 'Topic results' })).toHaveCount(0)
  await expect(page.getByText(/Follow-up searches only/)).toHaveCount(0)
  await page.getByRole('button', { name: 'Explore topic' }).click()
  expect(topicRequests.at(-1)).toMatchObject({
    selected_curriculum_uuid: curriculum.uuid,
    search_scope: 'selected_subject',
    context_question: null,
    source_version_uuids: [],
  })
  await expect(page.getByRole('heading', { name: 'Chemistry Resource Book' })).toBeVisible()

  await page.getByRole('button', { name: 'Open PDF · p. 1' }).click()
  const pdf = page.getByRole('dialog', { name: 'Chemistry Resource Book' })
  await expect(pdf.getByRole('alert')).toHaveText('The PDF could not be opened.')
  await pdf.getByRole('button', { name: 'Retry PDF' }).click()
  await expect(pdf.getByRole('img', { name: 'Rendered PDF page 1' })).toBeVisible()
  await expect(pdf.getByRole('link', { name: 'Open in browser' })).toHaveAttribute('href', /#page=1$/)
  const rechecked = page.waitForResponse(response => response.url().endsWith('/pdf') && response.status() === 200,
    { timeout: 10_000 })
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await rechecked
  await expect(pdf.getByRole('img', { name: 'Rendered PDF page 1' })).toBeVisible()

  pdfRevoked = true
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(pdf).toHaveCount(0)
  await expect(page.getByRole('status')).toContainText('This approved PDF is no longer available')
  await expect(page.getByRole('region', { name: 'Topic results' })).toHaveCount(0)

  await page.getByLabel('Topic or question').fill('unsupported topic with no evidence')
  await page.getByRole('button', { name: 'Explore topic' }).click()
  await expect(page.getByText('No sufficient approved source found')).toBeVisible()
  await expect(page.locator('[id^="source-"]')).toHaveCount(0)
  await expect(page.locator('img[src*="lrn"]')).toHaveCount(0)

  await page.route(`${API_URL}/studytomy/orgs/**/syllabus-library/access`, async (route) => {
    await route.fulfill({ status: 403, json: { detail: 'Not assigned to source review.' } })
  })
  await page.goto(`${BASE_URL}/orgs/${ORG_SLUG}/dash/studytomy/syllabus-library`)
  await expect(page.getByText('This account cannot access the educator source library.')).toBeVisible()
  await expect(page.getByRole('button', { name: /approve/i })).toHaveCount(0)
})

test('learner explains the submitted question using a single approved source', async ({ page }) => {
  const topicRequests: Record<string, unknown>[] = []
  await page.route(`${API_URL}/studytomy/orgs/**/explore/curricula`, route => route.fulfill({ json: [curriculum] }))
  await page.route(`${API_URL}/studytomy/orgs/**/explore/topics`, async route => {
    const body = route.request().postDataJSON() as Record<string, unknown>
    topicRequests.push(body)
    const response = groundedResult()
    await route.fulfill({ json: body.sources_only
      ? { ...response, status: 'sources_found', explanation: null, answer_blocks: [] }
      : response })
  })

  await page.goto(`${BASE_URL}/orgs/${ORG_SLUG}/explore`)
  await page.getByRole('combobox', { name: 'Syllabus context' }).click()
  await page.getByRole('option', { name: /Chemistry · Grade 12/ }).click()
  await page.getByRole('combobox', { name: 'Search scope' }).click()
  await page.getByRole('option', { name: 'Resources for this syllabus' }).click()
  await page.getByLabel('Topic or question').fill('Explain electrolysis using the approved source')
  await page.getByRole('checkbox', { name: /Use approved source images/ }).check()
  await page.getByRole('button', { name: 'Explore topic' }).click()
  const explain = page.getByRole('button', { name: 'Explain using this source' })
  await expect(explain).toBeVisible()
  expect(topicRequests.at(-1)).toMatchObject({ sources_only: true, include_visuals: false, source_version_uuids: [] })

  await page.getByLabel('Topic or question').fill('This draft has not been submitted')
  await explain.click()
  await expect(page.getByRole('heading', { name: 'Source-grounded explanation' })).toBeVisible()
  expect(topicRequests.at(-1)).toMatchObject({
    query: 'Explain electrolysis using the approved source',
    selected_curriculum_uuid: curriculum.uuid, search_scope: 'selected_syllabus',
    sources_only: false, include_visuals: true, source_version_uuids: ['e2e-source-version'],
  })
})
