import type { ExamPaperPreview } from './contentReview'

export type PrintCopy = 'questions' | 'marking'

const entities: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}

function escape(value: string | number) {
  return String(value).replace(/[&<>"']/g, char => entities[char])
}

function renderQuestion(question: ExamPaperPreview['sections'][number]['questions'][number], copy: PrintCopy) {
  const header = `<p class="prompt">${escape(question.prompt)}</p><p class="marks">${escape(question.marks)} marks</p>`
  if (copy === 'marking') {
    const answers = question.key.map(answer => `<li>${escape(answer)}</li>`).join('')
    const tolerance = question.tolerance !== undefined && question.tolerance > 0
      ? `<p>Accepted tolerance ±${escape(question.tolerance)}${question.unit ? ` ${escape(question.unit)}` : ''}</p>` : ''
    const description = question.response_type === 'multiple' ? 'All required selections' : 'Accepted answer'
    return `<li>${header}<p>${description}</p><ul>${answers}</ul>${tolerance}</li>`
  }
  if (question.choices.length) {
    const choices = question.choices.map(choice => `<li>${escape(choice)}</li>`).join('')
    const direction = question.response_type === 'multiple' ? 'Select all answers that apply.' : 'Select one answer.'
    return `<li>${header}<p>${direction}</p><ol type="A">${choices}</ol></li>`
  }
  const unit = question.unit ? ` (${escape(question.unit)})` : ''
  return `<li>${header}<p class="answer">Answer${unit}</p></li>`
}

export function printableExamCopy(paper: ExamPaperPreview, copy: PrintCopy) {
  const title = escape(paper.title)
  const copyTitle = copy === 'marking' ? 'Marking scheme' : 'Question paper'
  const deadline = new Date(paper.due_at).toLocaleString('en-LK', {
    timeZone: 'Asia/Colombo', dateStyle: 'medium', timeStyle: 'short',
  })
  const duration = paper.duration_minutes ? ` · ${escape(paper.duration_minutes)} minutes` : ''
  const sections = paper.sections.map(section =>
    `<section><h2>${escape(section.title)}</h2><ol>${section.questions.map(question => renderQuestion(question, copy)).join('')}</ol></section>`,
  ).join('')
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${title} · ${copyTitle}</title>
<style>
  @page { size: A4; margin: 16mm; }
  body { color: #17212b; font: 11pt/1.5 system-ui, sans-serif; }
  main { margin: auto; max-width: 178mm; padding: 0 12px; overflow-wrap: anywhere; }
  header { border-bottom: 1px solid #66727f; margin-bottom: 16px; padding-bottom: 12px; }
  h1, h2 { line-height: 1.25; margin: 0 0 6px; }
  h2 { font-size: 1.2em; break-after: avoid-page; }
  p { margin: 3px 0; }
  section { margin-bottom: 16px; }
  section > ol > li { break-inside: avoid-page; padding: 0 0 10px 4px; }
  .prompt { white-space: pre-wrap; }
  .marks, .reference { color: #3e4853; font-size: .9em; }
  .answer { border-bottom: 1px solid #8b959e; margin-top: 24px; }
  @media print { main { max-width: none; padding: 0; } }
</style>
<body><main>
<header>
<p>Course review copy · ${copyTitle}</p>
<h1>${title}</h1>
<p>${escape(paper.total_marks)} marks${duration} · Due ${escape(deadline)} Sri Lanka time</p>
<p class="reference">Paper reference ${escape(paper.digest)}</p>
</header>
${sections}
</main></body></html>`
}
