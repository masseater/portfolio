import { headingsOf } from "@r_masseater/sloppedia";

import type { MarkdownModule } from "./markdown.ts";

type Heading = ReturnType<typeof headingsOf>[number];

/** @stability experimental */
export const tocOf = ({ tableOfContents }: MarkdownModule): readonly Heading[] =>
  headingsOf(tableOfContents);
