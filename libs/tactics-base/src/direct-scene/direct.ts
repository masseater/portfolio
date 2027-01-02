import type { Controls } from "#/focus/index.ts";
import { glowOf, momentOf } from "#/focus/index.ts";
import type { Look, Screen } from "#/screen/index.ts";
import { lookFor } from "#/stage/index.ts";
import type { Set } from "#/stage/index.ts";
import type { Framing } from "#/view/index.ts";

import { createCutaway } from "./cutaway.ts";
import type { Fit } from "./fit.ts";
import { createOverlay } from "./overlay.ts";
import { poseTroop, puffsOf } from "./troop.ts";

/** @hime5 tactics-base.direct.cue */
export type Cue = Readonly<{ look: Look; overlaid: boolean }>;

/** @hime5 tactics-base.direct.take */
export type Take = Readonly<{ fit: Fit; framing: Framing; time: number }>;

/** @hime5 tactics-base.direct.director */
export type Director = (take: Take) => Cue;

/** @hime5 tactics-base.direct.company */
export type Company = Pick<Controls, "place" | "watch"> &
  Readonly<{ screen: Screen; set: Set; still: boolean }>;

export const createDirector = ({ screen, set, still, watch, place }: Company): Director => {
  const cutaway = createCutaway(set);
  const overlay = createOverlay({ screen, set, place });
  return ({ fit, framing, time }) => {
    const focus = watch(time);
    const moment = momentOf(focus, time, still);
    const shot = cutaway({ focus, age: moment.age, aspect: fit.aspect, framing });
    const parade = { focus, moment, yaw: framing.yaw, shot };
    poseTroop(set.world.members, parade);
    set.world.dust.show(puffsOf(set.world.members, parade));
    return {
      overlaid: overlay({ focus, board: fit, moment }),
      look: lookFor({ framing, mood: set.mood, glow: glowOf(focus, moment) }, shot),
    };
  };
};
