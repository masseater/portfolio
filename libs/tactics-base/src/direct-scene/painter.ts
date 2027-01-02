import { Effect } from "effect";

import { aimSun } from "#/daylight/index.ts";
import type { Screen } from "#/screen/index.ts";
import type { Set } from "#/stage/index.ts";
import { aim } from "#/view/index.ts";

import type { Cue, Director } from "./direct.ts";
import { fitOf, stretch } from "./fit.ts";
import type { Fit } from "./fit.ts";

/** @hime5 tactics-base.painter.crew */
export type Crew = Readonly<{ screen: Screen; set: Set; direct: Director }>;

/** @hime5 tactics-base.painter.frame */
type Frame = Readonly<{ fit: Fit; cue: Cue }>;

const expose = ({ screen, set }: Crew, { fit, cue }: Frame): Effect.Effect<void> =>
  Effect.sync(() => {
    screen.renderer.shadowMap.needsUpdate = true;
    const exposure = screen.shoot({
      scene: set.world.scene,
      camera: set.camera,
      ...fit,
      tag: "main",
    });
    screen.develop(exposure, cue.look);
    if (cue.overlaid) {
      screen.stamp(exposure);
    }
    screen.show(exposure, fit.zoom);
  });

export const paint = Effect.fn(function* paint(crew: Crew, time: number) {
  const { screen, set, direct } = crew;
  const fit = fitOf(set.host);
  yield* stretch({ host: set.host, canvas: screen.renderer.domElement }, fit);
  const framing = set.lookout.frame(fit.aspect);
  aim(set.camera, framing, fit.aspect);
  aimSun(set.world.lights, set.mood, framing);
  screen.post.time.value = time;
  yield* expose(crew, { fit, cue: direct({ fit, framing, time }) });
  set.host.dataset["scene"] = "drawn";
});
