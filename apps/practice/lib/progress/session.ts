// The LMS owns identity and credentials. Practice receives only records and a
// tokenless renewal status; it never reads or stores either LMS token.
const recordsUrl = 'https://lms.studytomy.com/api/practice/records?v=2';
const renewalUrl = 'https://lms.studytomy.com/api/auth/practice-renew';
type RenewalOutcome = 'renewed' | 'unauthenticated' | 'transient';

// One attempt per failed read, not per write. A per-tab single-flight avoids
// unnecessary rotations, and the LMS backend's existing grace window handles
// independent tabs sharing the browser's host-only cookies.
export function createPracticeRecordsRequest(
  fetcher: typeof fetch = (...args) => fetch(...args),
  now: () => number = Date.now,
) {
  let renewal: Promise<RenewalOutcome> | undefined;
  let generation = 0;
  let terminalUntil = 0;
  let transientUntil = 0;

  function renew(): Promise<RenewalOutcome> {
    if (renewal) return renewal;
    if (now() < terminalUntil) return Promise.resolve('unauthenticated');
    if (now() < transientUntil) return Promise.resolve('transient');
    renewal = (async () => {
      try {
        const response = await fetcher(renewalUrl, {
          method: 'POST',
          credentials: 'include',
          redirect: 'error',
          cache: 'no-store',
          signal: AbortSignal.timeout(9000),
          headers: { 'X-Practice-Session': 'renew' },
        });
        if (response.status === 204) {
          generation++;
          terminalUntil = transientUntil = 0;
          return 'renewed';
        }
        if (response.status === 401 || response.status === 403) {
          // A guest need not make another renewal request on each read; a
          // successful later Records GET immediately clears this short cooldown.
          terminalUntil = now() + 30_000;
          return 'unauthenticated';
        }
      } catch {
        // Network and service errors do not establish a new session.
      }
      transientUntil = now() + 5_000;
      return 'transient';
    })().finally(() => {
      renewal = undefined;
    });
    return renewal;
  }

  return async function requestRecords(
    method: string,
    headers: HeadersInit,
    body?: object,
  ): Promise<Response> {
    const send = () =>
      fetcher(recordsUrl, {
        method,
        credentials: 'include',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(9000),
        headers,
        body: body && JSON.stringify(body),
      });
    const observedGeneration = generation;
    const response = await send();
    if (response.ok) terminalUntil = transientUntil = 0;
    if (method !== 'GET' || response.status !== 401) return response;
    // A concurrent read may have been issued with an old cookie just before
    // another renewal completed. Give it exactly one fresh read, no rotation.
    const outcome =
      observedGeneration !== generation ? 'renewed' : await renew();
    if (outcome === 'unauthenticated') return response;
    if (outcome === 'transient') {
      throw Error(
        'Online saving is temporarily unavailable. Keep practising locally.',
      );
    }
    // The caller still verifies the returned account/device and revision.
    // A second 401 never loops and a failed mutation is never replayed.
    return send();
  };
}

export const requestPracticeRecords = createPracticeRecordsRequest();
