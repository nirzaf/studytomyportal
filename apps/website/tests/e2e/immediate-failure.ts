import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

/** Keep the full Playwright report and expose early diagnostics even if a
 * later browser is still running or the whole run reaches its time limit. */
export default class ImmediateFailureReporter implements Reporter {
  onTestEnd(test: TestCase, result: TestResult): void {
    if (result.status === test.expectedStatus || result.status === 'skipped') return;
    console.error(`[website browser] ${test.titlePath().filter(Boolean).join(' > ')}: ${result.status}`);
    for (const error of result.errors) {
      const message = error.message ?? error.value ?? 'No assertion message';
      console.error(message.slice(0, 6000));
    }
  }
}
