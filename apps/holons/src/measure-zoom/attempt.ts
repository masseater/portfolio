import { Effect, Schema } from "effect";

const taggedError = Schema.TaggedError;

export class BrowserError extends taggedError<BrowserError, { readonly brand: unique symbol }>()(
  "BrowserError",
  { cause: Schema.Unknown },
) {}

export const attempt = <Value>(
  evaluate: () => Promise<Value>,
): Effect.Effect<Value, BrowserError> =>
  Effect.tryPromise({ try: evaluate, catch: (cause) => BrowserError.make({ cause }) });
