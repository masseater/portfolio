import { entryDates } from "@r_masseater/entry-markdown/git-date";
import { MARKDOWN_EXTENSION } from "@r_masseater/glossary";
import type { PlatformError } from "effect";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Path,
  Schema,
  String as Str,
  Struct,
  pipe,
} from "effect";
import { Command } from "effect/cli";
import { parse, stringify } from "yaml";

import { Frontmatter, StageSchema } from "#/entry/index.server.ts";

import type { MissingFrontmatter } from "./standard-site/index.ts";
import { split } from "./standard-site/index.ts";

/** @hime5 portfolio.standard-site-command.source-dir */
const SOURCE_DIR = "content/slogs";

/** @hime5 portfolio.standard-site-command.output-dir */
const OUTPUT_DIR = "node_modules/.cache/standard-site/slogs";

/** @hime5 portfolio.standard-site-command.blog-frontmatter */
const BlogFrontmatter = Schema.Struct(Struct.omit(Frontmatter.fields, ["date", "updated"]));

const decodeFrontmatter = Schema.decodeUnknownEffect(BlogFrontmatter);

type Blog = typeof BlogFrontmatter.Type;

const isPublic = ({ published, stage }: Blog): boolean =>
  published && stage !== StageSchema.enums.idea;

type Dates = Effect.Success<ReturnType<typeof entryDates>>;

const render = (frontmatter: Blog, { date, updated }: Dates, body: string): string =>
  `---\n${stringify(
    {
      title: frontmatter.title,
      description: frontmatter.description,
      tags: frontmatter.tags,
      publishDate: date,
      updatedAt: updated,
    },
    { lineWidth: 0 },
  )}---\n${body}`;

const stage = Effect.fn(function* stage(
  file: string,
): Effect.fn.Return<
  boolean,
  MissingFrontmatter | Schema.SchemaError | PlatformError.PlatformError,
  FileSystem.FileSystem | Path.Path
> {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const source = path.join(SOURCE_DIR, file);
  const { yaml, body } = yield* fileSystem
    .readFileString(source)
    .pipe(Effect.flatMap((text) => split(file, text)));
  const frontmatter = yield* decodeFrontmatter(parse(yaml));
  if (!isPublic(frontmatter)) {
    return false;
  }
  const dates = yield* entryDates(source);
  yield* fileSystem.writeFileString(path.join(OUTPUT_DIR, file), render(frontmatter, dates, body));
  return true;
});

/** @hime5 portfolio.standard-site-command.program */
const program = Effect.gen(function* stageBlogs() {
  const fileSystem = yield* FileSystem.FileSystem;
  yield* fileSystem.remove(OUTPUT_DIR, { recursive: true, force: true });
  yield* fileSystem.makeDirectory(OUTPUT_DIR, { recursive: true });
  const entries = yield* fileSystem.readDirectory(SOURCE_DIR);
  const files = pipe(entries, Arr.filter(Str.endsWith(MARKDOWN_EXTENSION)));
  const staged = yield* Effect.all(pipe(files, Arr.map(stage)), { concurrency: "unbounded" });
  const count = pipe(staged, Arr.filter(Boolean)).length;
  yield* Effect.logInfo("standard-site.staged").pipe(Effect.annotateLogs({ count }));
});

/**
 * @hime5 portfolio.standard-site-command.command
 * @internal
 */
export const command = Command.make("standard-site", {}, () =>
  program.pipe(Effect.withSpan("standard-site.stage"), Effect.scoped),
);
