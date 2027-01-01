// Loads only the `bun:test` module types. Bun's global types are left out on
// purpose: they override `fetch` for app code that runs in Workers and browsers.
/// <reference types="bun-types/test" />
