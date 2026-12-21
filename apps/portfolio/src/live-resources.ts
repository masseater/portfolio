import { Database as D1Database } from "@alchemy.run/cloudflare/D1";
import { JAPAN_DATABASE_HINT } from "@r_masseater/cloudflare-site/japan";
import { japanDatabase } from "@r_masseater/cloudflare-site/japan-database";
import { RemovalPolicy, makeRandom } from "alchemy";
import { Random } from "alchemy/Random";
import { Effect, Option } from "effect";

/** @hime5 portfolio.live-resources.live-worker-name */
export const LIVE_WORKER_NAME = "masseater-dev-web-prod-rglwbf5s7tzrekzs";

/** @hime5 portfolio.live-resources.live-database-name */
const LIVE_DATABASE_NAME = "masseater-dev-StarsJapan-prod-hixvqt26zmisgqo6";

/** @hime5 portfolio.live-resources.account-stack */
const ACCOUNT_STACK = "masseater-dev";

/** @hime5 portfolio.live-resources.production-stage */
export const PRODUCTION_STAGE = "prod";

export const stars = Effect.fn(function* stars(production: boolean) {
  if (production) {
    return yield* D1Database("StarsJapan", {
      name: LIVE_DATABASE_NAME,
      primaryLocationHint: JAPAN_DATABASE_HINT,
      migrations: "./drizzle",
    }).pipe(RemovalPolicy.protect());
  }
  return yield* japanDatabase("Stars", { migrations: "./drizzle", name: Option.none() });
});

export const visitorSalt = Effect.fn(function* visitorSalt(production: boolean) {
  if (production) {
    const { text } = yield* Random.ref("VisitorSalt", {
      stack: ACCOUNT_STACK,
      stage: PRODUCTION_STAGE,
    });
    return text;
  }
  return yield* makeRandom("VisitorSalt");
});
