import { Effect, FileSystem, Path } from "effect";
import { Command } from "effect/cli";

import { ASSETS_DIR, OUTDIR, SITE_DIR } from "#/config/index.ts";
import { pageHeaders } from "#/write-site/index.ts";

/** @hime5 holons.write-site-command.page */
const PAGE = "index.html";

/** @hime5 holons.write-site-command.headers-file */
const HEADERS_FILE = "_headers";

/** @hime5 holons.write-site-command.program */
const program = Effect.gen(function* writeSite() {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const html = yield* fileSystem.readFileString(path.join(ASSETS_DIR, PAGE));
  yield* fileSystem.remove(OUTDIR, { recursive: true, force: true });
  yield* fileSystem.makeDirectory(path.join(OUTDIR, SITE_DIR), { recursive: true });
  yield* fileSystem.copyFile(path.join(ASSETS_DIR, PAGE), path.join(OUTDIR, SITE_DIR, PAGE));
  const headers = yield* pageHeaders(html);
  yield* fileSystem.writeFileString(path.join(OUTDIR, HEADERS_FILE), headers);
});

/**
 * @hime5 holons.write-site-command.command
 * @internal
 */
export const command = Command.make("write-site", {}, () => program.pipe(Effect.scoped));
