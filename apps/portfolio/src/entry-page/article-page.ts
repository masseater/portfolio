import { verbatim } from "@r_masseater/plover";
import {
  Heading,
  Morph,
  Reading,
  ReadingAside,
  ReadingTitle,
  Stack,
  TitleBar,
} from "@r_masseater/plover/ui";
import { Option, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { EntryMeta, EntryToc, entryTitleTransition, findLoadedBody, tocOf } from "#/entry/index.ts";
import type { Entry } from "#/entry/index.ts";

import { EntryProse } from "./entry-prose.ts";

const tocView = <Msg>(
  html: Html.H<Msg>,
  entry: Entry,
): ReturnType<Html.H<Msg>["nav"]["attr"]> | null =>
  pipe(
    findLoadedBody(entry),
    Option.flatMap((body) => EntryToc({ html, headings: tocOf(body) })),
    Option.getOrNull,
  );

/** @stability experimental */
export const ArticlePage = <Msg>({
  html,
  entry,
  star,
}: Readonly<{ html: Html.H<Msg>; entry: Entry; star: View.Content<Msg> }>): ReturnType<
  Html.H<Msg>["article"]["attr"]
> => {
  const heading = ReadingTitle<
    ReturnType<Html.H<Msg>["h1" | "h2" | "h3" | "h4" | "h5" | "h6"]["attr"]>
  >(Heading(html, { level: 1, size: "xl" }));
  const title = Morph<ReturnType<Html.H<Msg>["h1" | "h2" | "h3" | "h4" | "h5" | "h6"]["attr"]>>(
    heading,
    entryTitleTransition(entry),
    "text",
  ).children(verbatim(entry.title));
  const header = Stack(html.header, { gap: "lg" }).children(title, EntryMeta({ html, entry }));
  return Reading(html.article).children(
    TitleBar(html.div).children(verbatim(entry.title)),
    ReadingAside(html.aside, { side: "start" }).children(star),
    Stack(html.div, { gap: "xl" }).children(header, EntryProse({ html, entry })),
    ReadingAside(html.aside, { side: "end" }).children(tocView(html, entry)),
  );
};
