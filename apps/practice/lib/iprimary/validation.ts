export class ContentValidationError extends Error {
  constructor(
    readonly file: string,
    readonly field: string,
    issue: string,
  ) {
    super(`${file}:${field}: ${issue}`);
    this.name = 'ContentValidationError';
  }
}

export interface Cursor {
  readonly value: unknown;
  readonly file: string;
  readonly field: string;
  readonly mediaExists?: (asset: string) => boolean;
}

export type Decoder<T> = (cursor: Cursor) => T;

export function fail(cursor: Cursor, message: string): never {
  throw new ContentValidationError(cursor.file, cursor.field, message);
}

export function child(
  cursor: Cursor,
  key: string | number,
  value: unknown,
): Cursor {
  return {
    ...cursor,
    value,
    field:
      typeof key === 'number'
        ? `${cursor.field}[${key}]`
        : `${cursor.field}.${key}`,
  };
}

export function asObject(cursor: Cursor): Record<string, unknown> {
  const value = cursor.value;
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return fail(cursor, 'expected an object');
  }
  return value as Record<string, unknown>;
}

type DecodedObject<S extends Record<string, Decoder<unknown>>> = {
  [K in keyof S as undefined extends ReturnType<S[K]> ? never : K]: ReturnType<
    S[K]
  >;
} & {
  [K in keyof S as undefined extends ReturnType<S[K]> ? K : never]?: Exclude<
    ReturnType<S[K]>,
    undefined
  >;
};

export function decodeObject<const S extends Record<string, Decoder<unknown>>>(
  shape: S,
) {
  return (cursor: Cursor): DecodedObject<S> => {
    const raw = asObject(cursor);
    for (const key of Object.keys(raw)) {
      if (!Object.hasOwn(shape, key))
        fail(child(cursor, key, raw[key]), 'unexpected field');
    }
    // Each own key is populated by its corresponding decoder before this boundary.
    return Object.fromEntries(
      Object.entries(shape).map(([key, decoder]) => [
        key,
        decoder(
          child(cursor, key, Object.hasOwn(raw, key) ? raw[key] : undefined),
        ),
      ]),
    ) as DecodedObject<S>;
  };
}

export function maybe<T>(decoder: Decoder<T>): Decoder<T | undefined> {
  return (cursor) => (cursor.value === undefined ? undefined : decoder(cursor));
}

export function choice<const T extends readonly (string | number | boolean)[]>(
  ...values: T
): Decoder<T[number]> {
  return (cursor) =>
    values.find((value) => value === cursor.value) ??
    fail(cursor, `expected one of ${values.join(', ')}`);
}

export function text(max: number): Decoder<string> {
  return (cursor) => {
    const value = cursor.value;
    if (typeof value !== 'string' || !value.trim() || value.length > max) {
      return fail(cursor, `expected non-empty text up to ${max} characters`);
    }
    return value.trim();
  };
}

export const MAX_CONTENT_ID_LENGTH = 80;
export function isContentId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= MAX_CONTENT_ID_LENGTH &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
  );
}

export const id: Decoder<string> = (cursor) => {
  if (!isContentId(cursor.value)) {
    return fail(
      cursor,
      'expected a stable lowercase kebab-case ID (up to 80 characters)',
    );
  }
  return cursor.value;
};

export function whole(min: number, max: number): Decoder<number> {
  return (cursor) => {
    const value = cursor.value;
    if (
      typeof value !== 'number' ||
      !Number.isSafeInteger(value) ||
      value < min ||
      value > max
    ) {
      return fail(cursor, `expected a whole number between ${min} and ${max}`);
    }
    return value;
  };
}

export function finiteNumber(cursor: Cursor): number {
  const value = cursor.value;
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fail(cursor, 'expected a finite number');
  }
  return value;
}

export function list<T>(decode: Decoder<T>, min = 0, max = 256): Decoder<T[]> {
  return (cursor) => {
    if (
      !Array.isArray(cursor.value) ||
      cursor.value.length < min ||
      cursor.value.length > max
    ) {
      return fail(cursor, `expected an array with ${min} to ${max} items`);
    }
    return cursor.value.map((item, index) =>
      decode(child(cursor, index, item)),
    );
  };
}

export function unique<T>(
  decode: Decoder<T>,
  getId: (entry: T) => string | number,
  min = 0,
): Decoder<T[]> {
  return (cursor) => {
    const seen = new Set<string | number>();
    return list(
      decode,
      min,
    )(cursor).map((entry, index) => {
      const key = getId(entry);
      if (seen.has(key))
        fail(child(cursor, index, entry), `duplicate ID or value "${key}"`);
      seen.add(key);
      return entry;
    });
  };
}

export function asset(...extensions: string[]): Decoder<string> {
  return (cursor) => {
    const value = cursor.value;
    if (
      typeof value !== 'string' ||
      value.length > 240 ||
      !/^\/learning\/(?:[a-z\d_-]+\/)*[a-z\d_-]+\.[a-z\d]+$/.test(value) ||
      !extensions.some((ext) => value.endsWith(`.${ext}`))
    ) {
      return fail(
        cursor,
        `expected a same-origin /learning/ asset (${extensions.join(', ')})`,
      );
    }
    if (cursor.mediaExists && !cursor.mediaExists(value)) {
      return fail(cursor, `media file does not exist: public${value}`);
    }
    return value;
  };
}
