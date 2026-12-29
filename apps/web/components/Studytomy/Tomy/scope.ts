// No guide on assessments, staff tools, checkout, messaging or unknown routes.
// A lesson has its own entry point behind the existing playground checks.
export function isLearnerPage(path: string) {
  return /^\/(?:orgs\/[^/]+\/)?(?:(?:courses|paths|trail|library|playgrounds|explore|search|course\/[^/]+|path\/[^/]+)\/?)?$/.test(path)
}
