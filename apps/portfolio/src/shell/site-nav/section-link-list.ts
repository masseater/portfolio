import { verbatim } from "@r_masseater/plover";
import { Cluster, CurrentMark, Link, Morph, Text } from "@r_masseater/plover/ui";
import { Array as Arr, Option, pipe } from "effect";
import type { Html } from "effect/ui/html";

import { externalSectionUrl, sectionMeta, sectionTarget, sections } from "#/config/index.ts";
import type { Section } from "#/config/index.ts";
import { messages } from "#/messages.ts";

const SectionLink = <Msg>({
  html,
  section,
  current,
}: Readonly<{
  html: Html.H<Msg>;
  section: Section;
  current: Option.Option<Section>;
}>): ReturnType<Html.H<Msg>["li"]["attr"]> => {
  const active = Option.isNone(externalSectionUrl(section)) && Option.contains(current, section);
  const currentPage = Option.getOrUndefined(Option.liftPredicate("page" as const, () => active));
  const mark = pipe(
    Option.liftPredicate(html.span, () => active),
    Option.map(CurrentMark),
    Option.toArray,
  );
  const label = Morph(html.span, `category-${section}`).children(
    verbatim(sectionMeta[section].title),
    ...mark,
  );
  return html.li.key(section).children(
    Link(html, { ...sectionTarget(section), quiet: true })
      .attrs({
        "aria-current": currentPage,
        translate: "no",
      })
      .children(label),
  );
};

/** @stability experimental */
export const SectionLinkList = <Msg>({
  html,
  current,
}: Readonly<{ html: Html.H<Msg>; current: Option.Option<Section> }>): ReturnType<
  Html.H<Msg>["nav"]["attr"]
> => {
  const links = pipe(
    sections,
    Arr.map((section) => SectionLink({ html, section, current })),
  );
  const list = Cluster(html.ul, { justify: "center", gap: "lg", nowrap: true });
  return html.nav
    .attr("aria-label", messages.text("sections"))
    .children(Text(list, { size: "sm", caps: true }).children(links));
};
