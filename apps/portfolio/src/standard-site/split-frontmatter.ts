import { withoutLeadingNewline } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";
import type { Yaml } from "mdast";
import remarkFrontmatter from "remark-frontmatter";
import remarkParse from "remark-parse";
import { unified } from "unified";

const markdownParser = unified().use(remarkParse).use(remarkFrontmatter, ["yaml"]);

const taggedError = Schema.TaggedError;

export class MissingFrontmatter extends taggedError<
  MissingFrontmatter,
  { readonly brand: unique symbol }
>()("MissingFrontmatter", { file: Schema.String }) {}

/** @hime5 portfolio.standard-site-command.parts */
type Parts = Readonly<{ yaml: string; body: string }>;

export const split = (file: string, text: string): Effect.Effect<Parts, MissingFrontmatter> =>
  pipe(
    Arr.head(markdownParser.parse(text).children),
    Option.filter((node): node is Yaml => node.type === "yaml"),
    Option.flatMap((node) =>
      pipe(
        Option.fromUndefinedOr(node.position),
        Option.flatMap((position) => Option.fromUndefinedOr(position.end.offset)),
        Option.map((offset) => ({
          yaml: node.value,
          body: withoutLeadingNewline(Str.slice(offset)(text)),
        })),
      ),
    ),
    Effect.fromOption,
    Effect.mapError(() => MissingFrontmatter.make({ file })),
  );
