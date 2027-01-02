import type { verbatim } from "@r_masseater/plover";
import { Badge, GutterSide, Link, Rail, Text } from "@r_masseater/plover/ui";
import { Array as Arr, Option, pipe } from "effect";
import type { Html } from "effect/ui/html";

import type { PagePath } from "#/config/index.ts";
import type { TagCount } from "#/filter-by-tag/tag-filter.ts";
import { messages } from "#/messages.ts";

type LocalizedText = ReturnType<typeof verbatim>;

/** @hime5 portfolio.tag-filter.all-key */
const ALL_KEY = "";

const TagLink = <Msg>({
  html,
  active,
  label,
  href,
  key,
}: Readonly<{
  html: Html.H<Msg>;
  active: boolean;
  label: LocalizedText;
  href: PagePath;
  key: string;
}>): ReturnType<Html.H<Msg>["li"]["attr"]> => {
  const current = Option.getOrUndefined(Option.liftPredicate("page" as const, () => active));
  return html.li.key(key).children(
    Badge(Link(html, { href, quiet: true }), { outline: true })
      .attrs({ title: label, "aria-current": current })
      .children(label),
  );
};

/** @stability experimental */
export const TagFilter = <Msg>({
  html,
  activeTag,
  counts,
  hrefOf,
}: Readonly<{
  html: Html.H<Msg>;
  activeTag: Option.Option<string>;
  counts: readonly TagCount[];
  hrefOf: (tag: Option.Option<string>) => PagePath;
}>): ReturnType<Html.H<Msg>["nav"]["attr"]> => {
  const all = TagLink({
    html,
    active: Option.isNone(activeTag),
    label: messages.text("allTags"),
    href: hrefOf(Option.none()),
    key: ALL_KEY,
  });
  const tags = pipe(
    counts,
    Arr.map(({ tag, count }) =>
      TagLink({
        html,
        active: Option.contains(activeTag, tag),
        label: messages.text("tagCount", { tag, count }),
        href: hrefOf(Option.some(tag)),
        key: tag,
      }),
    ),
  );
  return GutterSide(html.nav)
    .attr("aria-label", messages.text("filterByTag"))
    .children(
      Text(Rail(html.ul, { item: "fit" }), { caps: true, quiet: true }).children(all, ...tags),
    );
};
