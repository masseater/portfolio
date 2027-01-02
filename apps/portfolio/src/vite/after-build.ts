import { fileURLToPath } from "node:url";

import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import manifest from "@r_masseater/agent-visualize/package.json" with { type: "json" };
import { NODE_MODULES_DIRECTORY } from "@r_masseater/glossary";
import { Effect, FileSystem, Path } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import type { Plugin } from "vite-plus";

/** @hime5 portfolio.after-build.client-out */
const CLIENT_OUT = "dist/client";

/** @hime5 portfolio.after-build.docs-out */
const DOCS_OUT = "dist/package-docs";

/** @hime5 portfolio.after-build.success */
const SUCCESS = 0;

/** @hime5 portfolio.vite.after-build.tools */
type Tools = ChildProcessSpawner.ChildProcessSpawner | FileSystem.FileSystem | Path.Path;

/** @hime5 portfolio.after-build.agent-visualize */
const AGENT_VISUALIZE = fileURLToPath(
  new URL(
    manifest.bin["agent-visualize"],
    import.meta.resolve("@r_masseater/agent-visualize/package.json"),
  ),
);

const ran = Effect.fn(function* ran(root: string, command: string, args: readonly string[]) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const options = { cwd: root, stdin: "ignore", stdout: "inherit", stderr: "inherit" } as const;
  const code = yield* spawner
    .exitCode(ChildProcess.make(command, args, options))
    .pipe(Effect.orDie);
  if (code !== SUCCESS) {
    return yield* Effect.die(new Error(`${command} exited with ${String(code)}`));
  }
  return yield* Effect.void;
});

const packageDocs = Effect.fn(function* packageDocs(root: string) {
  const path = yield* Path.Path;
  const fs = yield* FileSystem.FileSystem;
  const workspace = yield* fs.realPath(path.join(root, "..", "..")).pipe(Effect.orDie);
  yield* ran(root, process.execPath, [
    AGENT_VISUALIZE,
    "skills",
    path.join(root, NODE_MODULES_DIRECTORY, "@r_masseater", "*"),
    path.join(workspace, NODE_MODULES_DIRECTORY, "@r_masseater", "*"),
    "--out",
    DOCS_OUT,
    "--no-landing",
  ]);
  const docs = path.join(root, DOCS_OUT);
  yield* fs.copy(docs, path.join(root, CLIENT_OUT), { overwrite: true }).pipe(Effect.orDie);
  yield* fs.remove(docs, { recursive: true }).pipe(Effect.orDie);
});

const standardSiteLinks = Effect.fn(function* standardSiteLinks(root: string) {
  const path = yield* Path.Path;
  yield* ran(root, path.join(root, NODE_MODULES_DIRECTORY, ".bin", "sequoia"), ["inject"]);
});

const finished = (root: string): Effect.Effect<void, never, Tools> =>
  packageDocs(root).pipe(Effect.andThen(standardSiteLinks(root)));

/** @stability experimental */
export const afterBuild = (): Plugin => ({
  name: "portfolio:after-build",
  apply: "build",
  buildApp: {
    order: "post",
    handler: (builder): Promise<void> =>
      finished(builder.config.root).pipe(Effect.provide(nodeServices), Effect.runPromise),
  },
});
