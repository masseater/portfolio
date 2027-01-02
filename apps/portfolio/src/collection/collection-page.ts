import { hrefOf, settled, verbatim } from "@r_masseater/plover";
import {
  Disclosure,
  DisclosureSummary,
  Gutter,
  Heading,
  Page,
  Stack,
  Surface,
  Text,
  tones,
} from "@r_masseater/plover/ui";
import { Array as Arr, Option, Schema, pipe } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";

import { AppRoute } from "#/config/index.ts";
import type { PagePath } from "#/config/index.ts";
import { CategorySchema, EntryFeed, EntryList, categoryMeta, collectionOf } from "#/entry/index.ts";
import type { Category, Entry, StarCounts } from "#/entry/index.ts";
import { TagFilter, tagCounts, withTag } from "#/filter-by-tag/index.ts";
import { messages } from "#/messages.ts";
import { ReadCounts, onlyInBrowser, starsLayer } from "#/star-songs/index.ts";
import type { CountsState } from "#/star-songs/index.ts";

type FoundCounts = Extract<CountsState, Readonly<{ status: "found" }>>;

const countsOf = (state: CountsState): StarCounts =>
  Option.map(
    Option.liftPredicate(state, (found): found is FoundCounts => found.status === "found"),
    ({ counts }) => counts,
  );

const tagHref =
  (category: Category) =>
  (tag: Option.Option<string>): PagePath =>
    hrefOf(
      AppRoute,
      AppRoute.Collection({ params: { category }, search: { tag: Option.getOrUndefined(tag) } }),
    );

const FeedView = <Msg>({
  html,
  category,
  entries,
}: Readonly<{
  html: Html.H<Msg>;
  category: Category;
  entries: readonly Entry[];
}>): ReturnType<Html.H<Msg>["div"]["attr"]> => {
  const title = verbatim(categoryMeta[category].title);
  const lede = messages.text("feedLede");
  const note = Surface(html.p, { tone: tones().muted, padding: "sm" });
  return Page(html.div, { width: "sm", gap: "xl" }).children(
    Stack(html.header, { gap: "md" }).children(
      Heading(html, { level: 1, size: "xl" }).children(title),
      Text(note, { size: "sm" }).children(lede),
    ),
    EntryFeed({ html, entries }),
  );
};

const IdeaList = <Msg>({
  html,
  ideas,
  starCounts,
}: Readonly<{
  html: Html.H<Msg>;
  ideas: readonly Entry[];
  starCounts: StarCounts;
}>): ReturnType<Html.H<Msg>["details"]["attr"]> | null =>
  pipe(
    Option.liftPredicate(ideas, Arr.isReadonlyArrayNonEmpty),
    Option.map((items) =>
      Disclosure(html).children(
        DisclosureSummary(html).children(messages.text("ideaSummary", { count: items.length })),
        EntryList({ html, entries: items, starCounts }),
      ),
    ),
    Option.getOrNull,
  );

const CardsView = <Msg>({
  html,
  category,
  entries,
  activeTag,
  starCounts,
}: Readonly<{
  html: Html.H<Msg>;
  category: Category;
  entries: readonly Entry[];
  activeTag: Option.Option<string>;
  starCounts: StarCounts;
}>): ReturnType<Html.H<Msg>["div"]["attr"]> => {
  const counts = tagCounts(entries);
  const shown = withTag(activeTag)(entries);
  const ideas = pipe(
    shown,
    Arr.filter(({ status }) => status === "idea"),
  );
  const listed = pipe(
    shown,
    Arr.filter(({ status }) => status !== "idea"),
  );
  const filter = pipe(
    Option.liftPredicate(counts, Arr.isReadonlyArrayNonEmpty),
    Option.map((found) => TagFilter({ html, activeTag, counts: found, hrefOf: tagHref(category) })),
    Option.getOrNull,
  );
  return Gutter(html.div).children(
    Heading(html, { level: 1, hidden: true }).children(verbatim(categoryMeta[category].title)),
    filter,
    Stack(html.div, { gap: "xl" }).children(
      EntryList({ html, entries: listed, starCounts }),
      IdeaList({ html, ideas, starCounts }),
    ),
  );
};

const isCards = (category: Category): boolean => categoryMeta[category].layout === "cards";

const CollectionPageNoDeps = Html.component({
  name: "CollectionPage",
  props: Schema.Struct({ category: CategorySchema, tag: Schema.optional(Schema.String) }),
  model: Schema.Struct({}),
  message: Schema.Never,
  queries: {
    counts: {
      query: ReadCounts,
      args: ({ props }) =>
        Option.getOrUndefined(
          Option.liftPredicate(props.category, isCards).pipe(
            Option.flatMap((category) => onlyInBrowser({ category })),
          ),
        ),
    },
  },
}).make({
  init: () => ({}),
  update: (step) => step.model,
  view: (html) => {
    const { category, tag } = html.props;
    const entries = collectionOf(category);
    if (!isCards(category)) {
      return FeedView({ html, category, entries });
    }
    const starCounts = html.queries.counts.pipe(settled, Option.flatMap(countsOf));
    return CardsView({
      html,
      category,
      entries,
      activeTag: Option.fromUndefinedOr(tag),
      starCounts,
    });
  },
});

/** @stability experimental */
export const CollectionPage = CollectionPageNoDeps.pipe(Component.provide(starsLayer));
