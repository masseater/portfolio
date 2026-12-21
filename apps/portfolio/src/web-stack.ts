import { Workers } from "@alchemy.run/cloudflare";
import type { InferEnv } from "@alchemy.run/cloudflare";
import { website } from "@r_masseater/plover/stack";
import { Stage } from "alchemy";
import { adopt } from "alchemy/AdoptPolicy";
import { Effect, Hash } from "effect";

import { site } from "#/config/index.ts";

import { APP_NAME } from "./app-name.ts";
import { LIVE_WORKER_NAME, PRODUCTION_STAGE, stars, visitorSalt } from "./live-resources.ts";

/** @hime5 portfolio.web-stack.domain */
const DOMAIN = new URL(site.url).hostname;

/** @hime5 portfolio.web-stack.star-writes-per-minute */
const STAR_WRITES_PER_MINUTE = 20;

/** @hime5 portfolio.web-stack.stars-limiter */
const STARS_LIMITER = Workers.RateLimit("STARS_LIMITER", {
  namespaceId: Math.abs(Hash.string(`${APP_NAME}-stars`)),
  simple: { limit: STAR_WRITES_PER_MINUTE, period: 60 },
});

/**
 * @hime5 portfolio.web-stack.web
 * @internal
 */
export const web = Effect.gen(function* web() {
  const production = (yield* Stage) === PRODUCTION_STAGE;
  const STARS = yield* stars(production);
  const VISITOR_SALT = yield* visitorSalt(production);
  return yield* website("Web", {
    limits: { cpuMs: 200 },
    ...(production && {
      name: LIVE_WORKER_NAME,
      domain: { name: DOMAIN, aliases: [`www.${DOMAIN}`] },
    }),
    env: { STARS, STARS_LIMITER, VISITOR_SALT },
  }).pipe(adopt(production));
});

/** @internal */
export type WebEnv = InferEnv<typeof web>;
