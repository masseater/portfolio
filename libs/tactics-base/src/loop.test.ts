import { describe, expect, it } from "@effect/vitest";
import { Effect, Function as Fn, MutableList } from "effect";

import { createFlag } from "./flag.ts";
import { runLoop } from "./loop.ts";

/** @hime5 tactics-base.loop.test.leaving */
const LEAVING = "visibilitychange";

/** @hime5 tactics-base.loop.test.flushed */
const FLUSHED = "flushed";

/** @hime5 tactics-base.loop.test.drawn-frame */
const drawnFrame = Effect.callback<number>((resume) => {
  requestAnimationFrame((stamp) => {
    resume(Effect.succeed(stamp));
  });
});

describe("runLoop", () => {
  it.effect("reports the drawing times before the page flushes its telemetry", () =>
    Effect.gen(function* leavePage() {
      const heard = MutableList.make<string>();
      const flush = (): void => {
        MutableList.append(heard, FLUSHED);
      };
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          document.addEventListener(LEAVING, flush);
        }),
        () =>
          Effect.sync(() => {
            document.removeEventListener(LEAVING, flush);
          }),
      );
      yield* Effect.acquireRelease(
        Effect.sync(() =>
          runLoop({
            now: () => performance.now(),
            lively: Fn.constFalse,
            stale: createFlag(),
            step: Fn.constVoid,
            draw: Fn.constVoid,
            report: ({ event }) => {
              MutableList.append(heard, event);
            },
          }),
        ),
        ({ stop }) => Effect.sync(stop),
      );
      yield* drawnFrame;
      yield* drawnFrame;
      document.dispatchEvent(new Event(LEAVING));

      expect(MutableList.takeAll(heard)).toStrictEqual(["frames", FLUSHED]);
    }).pipe(Effect.scoped),
  );
});
