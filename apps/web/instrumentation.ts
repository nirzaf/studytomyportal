export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (process.env.OTEL_EXPORTER_OTLP_ENDPOINT && process.env.OTEL_SDK_DISABLED !== "true" &&
        process.env.NEXT_PHASE !== "phase-production-build") {
      const { startTelemetry } = await import("./lib/telemetry.server");
      startTelemetry();
    }
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

export const onRequestError = async (
  error: Error & { digest?: string },
  request: Request,
  context: { routerKind: string; routePath: string; routeType: string; revalidateReason?: string }
) => {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.OTEL_EXPORTER_OTLP_ENDPOINT &&
      process.env.OTEL_SDK_DISABLED !== "true") {
    const { recordServerError } = await import("./lib/telemetry.server");
    recordServerError(error);
  }
  // Sentry is already initialized via sentry.server.config; just capture if active
  const Sentry = await import("@sentry/nextjs");
  if (Sentry.isInitialized()) {
    Sentry.captureException(error, {
      extra: {
        routerKind: context.routerKind,
        routePath: context.routePath,
        routeType: context.routeType,
        revalidateReason: context.revalidateReason,
      },
    });
  }
};
