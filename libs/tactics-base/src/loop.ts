import { Duration, Effect } from "effect";

import type { BaseEvent } from "./brief.ts";
import type { PendingFlag } from "./flag.ts";

/** @hime5 tactics-base.loop.pace */
export type Pace = Readonly<{
  now: () => number;
  lively: () => boolean;
  stale: PendingFlag;
  step: (time: number, tick: number) => void;
  draw: (time: number) => Effect.Effect<void>;
  report: (event: BaseEvent) => void;
}>;

/** @hime5 tactics-base.loop.tally */
type Tally = Readonly<{ count: number; total: number; worst: number }>;

/** @hime5 tactics-base.loop.due */
type Due = Readonly<{ time: number; due: boolean }>;

/** @hime5 tactics-base.loop.ticks */
const TICKS = 10;

/** @hime5 tactics-base.loop.beats */
const BEATS = 20;

/** @hime5 tactics-base.loop.no-request */
const NO_REQUEST = 0;

/** @hime5 tactics-base.loop.no-frames */
const NO_FRAMES = 0;

/** @hime5 tactics-base.loop.count-step */
const COUNT_STEP = 1;

/** @hime5 tactics-base.loop.unseen */
const UNSEEN = -1;

/** @hime5 tactics-base.loop.empty-tally */
const EMPTY_TALLY: Tally = { count: NO_FRAMES, total: NO_FRAMES, worst: NO_FRAMES };

/** @hime5 tactics-base.loop.before-others */
const BEFORE_OTHERS = { capture: true };

const ticker = (pace: Pace): (() => Due) => {
  let seen = UNSEEN;
  let heard = UNSEEN;
  return () => {
    const time = pace.now();
    const tick = Math.floor(time * TICKS);
    const beat = Math.floor(time * BEATS);
    const stepped = tick !== seen;
    const moved = pace.lively() && beat !== heard;
    seen = tick;
    heard = beat;
    if (stepped) {
      pace.step(time, tick);
    }
    return { time, due: stepped || moved };
  };
};

/** @hime5 tactics-base.loop.meter */
type Meter = Readonly<{
  time: (work: Effect.Effect<void>) => Effect.Effect<void>;
  flush: () => void;
}>;

const counted = (tally: Tally, spent: number): Tally => ({
  count: tally.count + COUNT_STEP,
  total: tally.total + spent,
  worst: Math.max(tally.worst, spent),
});

const meter = (report: Pace["report"]): Meter => {
  let tally = EMPTY_TALLY;
  return {
    time: Effect.fn(function* time(work) {
      const [spent] = yield* Effect.timed(work);
      tally = counted(tally, Duration.toMillis(spent));
    }),
    flush: (): void => {
      if (tally.count > NO_FRAMES) {
        report({
          event: "frames",
          count: tally.count,
          meanMillis: tally.total / tally.count,
          worstMillis: tally.worst,
        });
      }
      tally = EMPTY_TALLY;
    },
  };
};

const drawnWhenDue = (pace: Pace, gauge: Meter): Effect.Effect<void> => {
  const due = ticker(pace);
  return Effect.suspend(() => {
    const { time, due: late } = due();
    if (pace.stale.take() || late) {
      return gauge.time(pace.draw(time));
    }
    return Effect.void;
  });
};

export const runLoop = Effect.fn(function* runLoop(pace: Pace) {
  const context = yield* Effect.context();
  const gauge = meter(pace.report);
  const shown = drawnWhenDue(pace, gauge);
  let request = NO_REQUEST;
  const frame = (): void => {
    Effect.runSyncWith(context)(shown);
    request = requestAnimationFrame(frame);
  };
  const watch = (): void => {
    cancelAnimationFrame(request);
    gauge.flush();
    if (!document.hidden) {
      request = requestAnimationFrame(frame);
    }
  };
  yield* Effect.acquireRelease(
    Effect.sync(() => {
      document.addEventListener("visibilitychange", watch, BEFORE_OTHERS);
      watch();
    }),
    () =>
      Effect.sync(() => {
        document.removeEventListener("visibilitychange", watch, BEFORE_OTHERS);
        cancelAnimationFrame(request);
        gauge.flush();
      }),
  );
});
