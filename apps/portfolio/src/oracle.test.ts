import { fileURLToPath } from "node:url";

import { verifyPloverApp } from "@r_masseater/plover/harness";
import { expect, test } from "vite-plus/test";

import { app } from "./app.ts";

/** @hime5 portfolio.oracle.test.root */
const ROOT = fileURLToPath(new URL("..", import.meta.url));

/** @hime5 portfolio.oracle.test.migrations */
const MIGRATIONS = fileURLToPath(new URL("../drizzle/", import.meta.url));

/** @hime5 portfolio.oracle.test.oracle-timeout */
const ORACLE_TIMEOUT = 1_800_000;

test(
  "every service and every screen passes plover's oracle",
  () =>
    expect(
      verifyPloverApp({
        root: ROOT,
        app,
        worker: {
          databases: { STARS: MIGRATIONS },
          vars: { VISITOR_SALT: "oracle" },
        },
      }),
    ).resolves.toBeUndefined(),
  ORACLE_TIMEOUT,
);
