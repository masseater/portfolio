import { Array as Arr, Option, pipe } from "effect";

import { sparksOf, trailOf } from "#/dust/index.ts";
import type { Source, Spark } from "#/dust/index.ts";
import type { Focus } from "#/focus/index.ts";
import { beatAt } from "#/roam-base/index.ts";
import type { Wisp } from "#/roam-base/index.ts";
import type { Member } from "#/stage/index.ts";

/** @hime5 tactics-base.puffs.departure */
const DEPARTURE = { from: 0.3, until: 0.8 } as const;

const spotOf = (member: Member, { at }: Wisp): Source["spot"] => {
  if (at === "spare") {
    return Option.getOrElse(member.spare, () => member.target.at);
  }
  return member.target.at;
};

const roamingAt =
  (members: readonly Member[]) =>
  (moment: number): readonly Source[] =>
    pipe(
      members,
      Arr.flatMap((member) =>
        pipe(
          beatAt(member.errand, moment).wisps,
          Arr.map((wisp) => ({ kind: wisp.kind, spot: spotOf(member, wisp) })),
        ),
      ),
    );

const departingAt =
  (focus: Focus) =>
  (moment: number): readonly Source[] => {
    if (focus.status !== "leaving" && focus.status !== "left") {
      return [];
    }
    const age = moment - focus.since;
    if (focus.target.form === "unit" && age >= DEPARTURE.from && age < DEPARTURE.until) {
      return [{ kind: "billow", spot: focus.target.at }];
    }
    return [];
  };

export const sourcesOf =
  (members: readonly Member[], focus: Focus) =>
  (moment: number): readonly Source[] => [
    ...roamingAt(members)(moment),
    ...departingAt(focus)(moment),
  ];

export const puffsAt = (members: readonly Member[], focus: Focus, time: number): readonly Spark[] =>
  sparksOf(trailOf(time, sourcesOf(members, focus)));
