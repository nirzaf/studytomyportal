import * as Sentry from "@sentry/nextjs";
import { scrubSentryBreadcrumb, scrubSentryEvent } from "./services/utils/ts/scrubUrl";
import { isServerNoise } from "./lib/errors/sentryNoise";

// server-wrapper.js passes the runtime environment through before requiring
// the Next.js server, so Sentry can read these values directly here.
const SENTRY_DSN = process.env.NEXT_PUBLIC_LEARNHOUSE_SENTRY_DSN;
const LEARNHOUSE_ENV = process.env.NEXT_PUBLIC_LEARNHOUSE_ENV || "dev";

if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    // The Portal owns the global provider when OTLP is enabled.
    enableOpenTelemetrySetup: !process.env.OTEL_EXPORTER_OTLP_ENDPOINT || process.env.OTEL_SDK_DISABLED === "true",
    environment: LEARNHOUSE_ENV,
    tracesSampleRate: LEARNHOUSE_ENV === "dev" ? 1.0 : 0.1,
    beforeSend(event, hint) {
      const msg =
        (hint?.originalException as Error)?.message ??
        event?.exception?.values?.[0]?.value ??
        "";

      if (msg.includes("Failed to find Server Action")) return null;
      if (msg.includes("Organization not found")) return null;
      if (msg.includes("Organization has no config")) return null;
      // Next.js internal: raised when a client/bot sends a malformed
      // Next-Router-State-Tree header. Handled by Next (falls back to full
      // render), so not actionable from app code.
      if (msg.includes("router state header was sent but could not be parsed")) return null;
      if (isServerNoise(msg)) return null;

      // Auth links carry reset codes / tokens / OAuth codes in the query.
      return scrubSentryEvent(event);
    },
    beforeSendTransaction(event) {
      return scrubSentryEvent(event);
    },
    beforeBreadcrumb(breadcrumb) {
      return scrubSentryBreadcrumb(breadcrumb);
    },
  });
}
