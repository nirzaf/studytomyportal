import type { ErrorCategory } from './types'

// The meaningful-error catalog. Ordered MOST-SPECIFIC first: classifyError()
// walks this list and the first category whose matchers hit wins, so narrow
// signatures (version mismatch, auth, plan limits, a specific 503 detail) sit
// above broad ones (generic 5xx, unknown). Strings in `messageIncludes` are
// compared lowercase.
//
// Grounded in a sweep of 221 real failure scenarios across the service layer,
// the FastAPI backend, the UI surfaces, and the browser runtime. This catalog
// is the single source of truth for what users read when something breaks;
// keep titles human and non-alarming, descriptions short and honest, and
// resolutions limited to actions that actually help for that failure.

export const ERROR_CATALOG: ErrorCategory[] = [
  {
    kind: 'version_mismatch',
    title: 'This page may be out of date',
    description:
      'Reload the page to get the latest version of Studytomy Portal.',
    matchers: {
      statuses: [],
      messageIncludes: [
        'failed to find server action',
        'older or newer deployment',
        'router state header was sent but could not be parsed',
      ],
      names: [],
    },
    resolutions: ['reload'],
  },
  {
    kind: 'chunk_load',
    title: "Part of the page didn’t load",
    description:
      "Check your connection and reload the page.",
    matchers: {
      statuses: [],
      messageIncludes: [
        'loading chunk',
        'chunkloaderror',
        'failed to load resource',
        'dynamically imported module',
        'importing a module script failed',
      ],
      names: ['ChunkLoadError'],
    },
    resolutions: ['reload', 'retry'],
  },
  {
    kind: 'auth_session',
    title: 'Sign in again',
    description:
      "Your session may have expired. Sign in again to continue.",
    matchers: {
      statuses: [401],
      messageIncludes: [
        'authentication required',
        'authentication failed',
        'invalid credentials',
        'could not validate credentials',
        'refresh token expired',
        'no refresh token',
        'session expired',
        'could not obtain a valid session token',
        'email not verified',
        'verify your email',
        'wrong_email_password',
        'account_locked',
        'unauthorized',
        'not authenticated',
        'please try logging in again',
      ],
      names: [],
    },
    resolutions: ['login', 'signout', 'report'],
  },
  {
    kind: 'plan_limit',
    title: 'This feature is unavailable',
    description:
      "This feature may be disabled for your organisation or unavailable on your plan. Ask an administrator to check your access.",
    matchers: {
      statuses: [402],
      messageIncludes: [
        'pro plan or higher',
        'requires a pro plan',
        'free plan',
        'enterprise_only',
        'enterprise only',
        'watermark_free_plan',
        'disabled for this organization',
        'is disabled',
        'development mode is disabled',
        'upgrade',
      ],
      names: [],
    },
    resolutions: ['home', 'contact_support', 'report'],
  },
  {
    kind: 'permission',
    title: "Access denied",
    description:
      "You don’t have permission to view this page or perform this action. Contact your organisation’s administrator if you need access.",
    matchers: {
      statuses: [403],
      messageIncludes: [
        'access denied',
        'does not have permission',
        'not public or not published',
        'admin access required',
        'api token is not scoped',
        'forbidden',
        'admin_only',
        'auth_required',
      ],
      names: [],
    },
    resolutions: ['home', 'signout', 'report'],
  },
  {
    kind: 'rate_limit',
    title: "Too many requests",
    description:
      "Please wait a moment before trying again.",
    matchers: {
      statuses: [429],
      messageIncludes: ['too many', 'rate limit', 'rate_limited', 'slow down', 'try again in', 'retry-after'],
      names: [],
    },
    resolutions: ['wait', 'retry'],
  },
  {
    kind: 'not_found',
    title: "Item not found",
    description:
      "This item may have moved, been deleted or become unavailable to your organisation.",
    matchers: {
      statuses: [404],
      messageIncludes: [
        'not found',
        'could not be found',
        "doesn't belong to",
        'unknown query',
        'unknown course query',
        'unknown detail query',
        'no longer active',
      ],
      names: [],
    },
    resolutions: ['home', 'retry', 'report'],
  },
  {
    kind: 'conflict',
    title: 'This change conflicts with existing data',
    description:
      "Check whether the item already exists or someone else has updated it.",
    matchers: {
      statuses: [409],
      messageIncludes: ['already exists', 'already taken', 'already registered', 'already a member', 'duplicate', 'conflict'],
      names: [],
    },
    resolutions: ['login', 'home', 'report'],
  },
  {
    kind: 'validation',
    title: 'Check your details',
    description:
      'Check for missing information, values outside the allowed range or incorrect formats.',
    matchers: {
      statuses: [400, 422],
      messageIncludes: [
        'is required',
        'must be a',
        'invalid format',
        'cannot be more than',
        'at least one',
        'no test cases defined',
        'no_answers_error',
        'select at least one',
        'invalid image url',
        'please fill in',
        'must be a comma-separated list',
        'must be a json object',
        'must pass',
        'grade must be a positive',
        'validation',
      ],
      names: ['ValidationError'],
    },
    resolutions: ['retry', 'report'],
  },
  {
    kind: 'org_config',
    title: 'Organisation setup is incomplete',
    description:
      "Ask an administrator to finish setting up your organisation.",
    matchers: {
      statuses: [],
      messageIncludes: ['organization has no config', 'has no config', 'config not found'],
      names: [],
    },
    resolutions: ['home', 'retry', 'report'],
  },
  {
    kind: 'payment',
    title: "We couldn’t confirm the billing change",
    description:
      'Check your payment or subscription status before trying again. Contact support if you are unsure whether you were charged.',
    matchers: {
      statuses: [],
      messageIncludes: [
        'checkout',
        'billing portal',
        'billing account',
        'subscription',
        'stripe',
        'could not start checkout',
        'failed to start checkout',
        'cancel subscription',
        'could not load purchases',
        'no billing account found',
      ],
      names: [],
    },
    resolutions: ['retry', 'contact_support', 'report'],
  },
  {
    kind: 'upload',
    title: "Upload failed",
    description:
      'Check the file size, format and your connection before trying again.',
    matchers: {
      statuses: [413],
      messageIncludes: [
        'payload too large',
        'file too large',
        'png or jpg',
        'did not return a valid image',
        'thumbnail',
        'upload_error',
        'upload failed',
      ],
      names: [],
    },
    resolutions: ['retry', 'report'],
  },
  {
    kind: 'ai',
    title: 'Couldn’t generate a response',
    description:
      'The request was interrupted or the response was incomplete. Please try again.',
    matchers: {
      statuses: [],
      messageIncludes: [
        'failed to get response reader',
        'no response body',
        'during grading',
        'error grading task',
        'code execution failed',
        'ai_failed',
        'magic block',
      ],
      names: [],
    },
    resolutions: ['retry', 'report'],
  },
  {
    kind: 'offline',
    title: 'Couldn’t connect to Studytomy Portal',
    description:
      "Check your internet connection and try again.",
    matchers: {
      statuses: [],
      messageIncludes: [
        'failed to fetch',
        'networkerror',
        'network error',
        'network request failed',
        'could not reach the backend',
        'could not reach the main platform',
        'connection issue',
        "isn't saving. check your connection",
        'load failed',
        'err_internet_disconnected',
        'err_network',
        'err_connection',
      ],
      names: ['NetworkError'],
    },
    resolutions: ['retry', 'reload'],
  },
  {
    kind: 'service_unavailable',
    title: 'Service unavailable',
    description:
      "The service may be offline or not yet configured. If the problem continues, contact support.",
    matchers: {
      statuses: [503],
      messageIncludes: [
        'service unavailable',
        'temporarily unavailable',
        'not configured',
        'storage not configured',
        'analytics not configured',
        'email service',
        'set learnhouse_judge0_api_url',
      ],
      names: [],
    },
    resolutions: ['wait', 'retry', 'report'],
  },
  {
    kind: 'timeout',
    title: 'The request timed out',
    description:
      'Check whether your changes were saved before trying again.',
    matchers: {
      statuses: [408, 504],
      messageIncludes: ['timeout', 'timed out', 'deadline exceeded', 'gateway timeout'],
      names: ['TimeoutError', 'AbortError'],
    },
    resolutions: ['retry', 'report'],
  },
  {
    kind: 'server',
    title: 'Server error',
    description:
      "The server couldn’t complete your request. Check for saved changes before trying again.",
    matchers: {
      statuses: [500, 502],
      messageIncludes: [
        'internal server error',
        'bad gateway',
        'storage service error',
        'analytics query failed',
        'unknown storage backend',
        'unexpected response',
        'the platform returned an unexpected response',
        'server error',
      ],
      names: [],
    },
    resolutions: ['retry', 'report', 'home'],
  },
]

// Catch-all. Has NO matchers (never matched by the loop); classifyError()
// returns it explicitly when nothing else fits. Still meaningfully better than
// a bare "Something went wrong": it owns the problem and offers real next steps.
export const UNKNOWN_CATEGORY: ErrorCategory = {
  kind: 'unknown',
  title: "Something went wrong",
  description:
    "We couldn’t confirm whether your request was completed. If the problem continues, report what happened without including any private information.",
  matchers: { statuses: [], messageIncludes: [], names: [] },
  resolutions: ['retry', 'report', 'home', 'signout'],
}
