import { sampledStackProps } from "@r_masseater/cloudflare-site/traced-providers";
import { Stack } from "alchemy";
import type { CompiledStack } from "alchemy";
import { Effect } from "effect";
import type { ConfigError } from "effect/Config";

import { PREFIX, requireAppPrefix } from "./src/app-name.ts";
import { web } from "./src/web-stack.ts";

/** @hime5 portfolio.alchemy.run.sampling */
const SAMPLING = { traceSampleRate: 0.1 };

/** @hime5 portfolio.alchemy.run.stack */
const stack: Effect.Effect<CompiledStack, ConfigError> & Readonly<{ stackName: string }> = Stack(
  `${PREFIX}portfolio`,
  sampledStackProps(SAMPLING),
  Effect.gen(function* stack() {
    const { url } = yield* web;
    yield* requireAppPrefix;
    return { url };
  }),
);

export default stack;
