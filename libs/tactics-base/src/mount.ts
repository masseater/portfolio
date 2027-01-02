import "@fontsource/biz-udpgothic/400.css";
import "@fontsource/dotgothic16/400.css";
import "./styles.css";
import { Duration, Effect, Option } from "effect";
import type { Scope } from "effect/Scope";

import { createScreen } from "#/screen/index.ts";
import type { Screen } from "#/screen/index.ts";

import type { Brief } from "./brief.ts";
import { createDirector, paint } from "./direct-scene/index.ts";
import { createFlag } from "./flag.ts";
import type { PendingFlag } from "./flag.ts";
import { createControls, alertOf, isCalm } from "./focus/index.ts";
import { runLoop } from "./loop.ts";
import { setUp, targetsOf } from "./stage/index.ts";
import type { Set } from "./stage/index.ts";

/** @hime5 tactics-base.mount.milliseconds-per-second */
const MILLISECONDS_PER_SECOND = 1000;

/** @hime5 tactics-base.mount.frozen */
const FROZEN = 0;

/** @hime5 tactics-base.mount.rehearsal */
type Rehearsal = Readonly<{ brief: Brief; screen: Screen; set: Set; stale: PendingFlag }>;

const timeOf = ({ clock, motion }: Brief): (() => number) => {
  const opened = clock.now();
  if (motion === "reduced") {
    return () => FROZEN;
  }
  return () => (clock.now() - opened) / MILLISECONDS_PER_SECOND;
};

const perform = Effect.fn(function* perform({ brief, screen, set, stale }: Rehearsal) {
  const seconds = timeOf(brief);
  const still = brief.motion === "reduced";
  const controls = yield* Effect.acquireRelease(
    Effect.sync(() =>
      createControls({
        host: set.host,
        camera: set.camera,
        lookout: set.lookout,
        targets: targetsOf(set),
        now: seconds,
        still,
        invalidate: stale.raise,
      }),
    ),
    ({ dispose }) => Effect.sync(dispose),
  );
  const direct = createDirector({ screen, set, still, ...controls });
  yield* runLoop({
    now: seconds,
    lively: () => !isCalm(controls.focus()),
    stale,
    step: (time, tick) => {
      set.world.step({ time, tick }, alertOf(controls.focus(), time));
    },
    draw: (time) => paint({ screen, set, direct }, time),
    report: brief.report,
  });
});

const redrawOnResize = (host: HTMLElement, redraw: () => void): Effect.Effect<void, never, Scope> =>
  Effect.acquireRelease(
    Effect.sync(() => {
      const resize = new ResizeObserver(redraw);
      resize.observe(host);
      return resize;
    }),
    (resize) =>
      Effect.sync(() => {
        resize.disconnect();
      }),
  ).pipe(Effect.asVoid);

const redrawOnFonts = (redraw: () => void): Effect.Effect<void, never, Scope> =>
  Effect.acquireRelease(
    Effect.sync(() => {
      document.fonts.addEventListener("loadingdone", redraw);
    }),
    () =>
      Effect.sync(() => {
        document.fonts.removeEventListener("loadingdone", redraw);
      }),
  );

const start = Effect.fn(function* start(host: HTMLElement, brief: Brief, screen: Screen) {
  const stale = createFlag();
  yield* Effect.addFinalizer(() => Effect.sync(screen.dispose));
  yield* perform({ brief, screen, set: setUp(host, brief, screen), stale });
  yield* redrawOnResize(host, stale.raise);
  yield* redrawOnFonts(stale.raise);
});

const sceneIn = (host: HTMLElement): Effect.Effect<HTMLCanvasElement, never, Scope> =>
  Effect.acquireRelease(
    Effect.sync(() => {
      const scene = document.createElement("canvas");
      scene.setAttribute("aria-hidden", "true");
      host.classList.add("tactics-base");
      host.append(scene);
      return scene;
    }),
    (scene) =>
      Effect.sync(() => {
        scene.remove();
        delete host.dataset["scene"];
      }),
  );

export const mountBase = Effect.fn(function* mountBase(host: HTMLElement, brief: Brief) {
  const scene = yield* sceneIn(host);
  const made = yield* createScreen({ scene, lettering: document.createElement("canvas") });
  if (Option.isNone(made)) {
    scene.remove();
    host.dataset["scene"] = "unsupported";
    brief.report({ event: "unsupported" });
    return;
  }
  const [setup] = yield* Effect.timed(start(host, brief, made.value));
  brief.report({ event: "ready", setupMillis: Duration.toMillis(setup) });
});
