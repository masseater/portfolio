import { browserRuntime } from "@r_masseater/cloudflare-site/portfolio";
import { DateTime, Effect } from "effect";
import { mountBase } from "tactics-base";

import { facilities, lead, units } from "./base.ts";

type Brief = Parameters<ReturnType<typeof mountBase>>[0];

type BaseEvent = Parameters<Brief["report"]>[0];

/** @hime5 portfolio.start-base.reduced */
const REDUCED = "(prefers-reduced-motion: reduce)";

const attributesOf = (event: BaseEvent): Readonly<Record<string, number>> => {
  if (event.event === "frames") {
    return {
      "frames.count": event.count,
      "frame.mean_ms": event.meanMillis,
      "frame.worst_ms": event.worstMillis,
    };
  }
  if (event.event === "ready") {
    return { "setup.ms": event.setupMillis };
  }
  return {};
};

const record = (event: BaseEvent): void => {
  const span = Effect.withSpan(`tactics-base.${event.event}`, { attributes: attributesOf(event) });
  browserRuntime().runFork(span(Effect.void));
};

const localHour = (): number => {
  const here = DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal());
  return DateTime.getPart(here, "hour");
};

const motionOf = (): Brief["motion"] => {
  if (globalThis.matchMedia(REDUCED).matches) {
    return "reduced";
  }
  return "full";
};

/** @stability experimental */
export const startBase = (host: HTMLElement): (() => void) =>
  mountBase(host)({
    lead,
    units,
    facilities,
    clock: { hour: localHour(), now: () => performance.now() },
    motion: motionOf(),
    report: record,
  });
