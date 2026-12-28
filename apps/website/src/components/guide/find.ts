/** The newest usable thing with this name. An answer in a conversation can appear more than once. */
export function find(root: Element, name: string): Element | null {
  const usable = (element: Element) => {
    const { width, height } = element.getBoundingClientRect();
    return width > 0 && height > 0 && !element.matches(':disabled') && element.getAttribute('aria-disabled') !== 'true';
  };
  return [...root.querySelectorAll(`[data-guide~="${name}"]`)].findLast(usable) ?? null;
}
