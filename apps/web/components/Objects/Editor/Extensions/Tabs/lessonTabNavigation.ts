export const REVEAL_LESSON_TAB = 'studytomy-reveal-lesson-tab'

export function lessonTabIndex(group: HTMLElement, target: HTMLElement): number {
  const content = group.querySelector(':scope > .lesson-tabs-content > [data-node-view-content-react]')
  return content ? Array.from(content.children).findIndex((panel) => panel.contains(target)) : -1
}

export function findLessonHeading(root: HTMLElement, hash: string): HTMLElement | null {
  let id: string
  try {
    id = decodeURIComponent(hash.slice(1))
  } catch {
    return null
  }
  if (!hash.startsWith('#') || !id.startsWith('heading-')) return null
  return root.querySelector<HTMLElement>(`#${CSS.escape(id)}`)
}

export function revealLessonTabs(heading: HTMLElement): boolean {
  const view = heading.ownerDocument.defaultView
  if (!view) return false
  const revealed = !heading.dispatchEvent(new view.Event(REVEAL_LESSON_TAB, { bubbles: true, cancelable: true }))
  if (revealed) {
    for (let ancestor = heading.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor instanceof view.HTMLDetailsElement) ancestor.open = true
    }
  }
  return revealed
}
