import { expect, test } from "bun:test";
import { getConfig } from "../services/config/config.ts";

test("runtime configuration preserves server environment and browser injection", () => {
  const key = "NEXT_PUBLIC_STUDYTOMY_RUNTIME_CONFIG_TEST";
  const previousValue = process.env[key];
  const previousWindow = globalThis.window;

  process.env[key] = "server-value";

  try {
    expect(getConfig(key)).toBe("server-value");

    globalThis.window = { __RUNTIME_CONFIG__: { [key]: "browser-value" } };
    expect(getConfig(key)).toBe("browser-value");
  } finally {
    if (previousValue === undefined) delete process.env[key];
    else process.env[key] = previousValue;

    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
