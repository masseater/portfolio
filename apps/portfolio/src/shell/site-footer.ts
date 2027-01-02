import { verbatim } from "@r_masseater/plover";
import { Cluster, Link, Morph, Overlay, Text, Visible } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { site } from "#/config/index.ts";
import { messages } from "#/messages.ts";
import { SocialLinkList } from "#/shell/site-nav/index.ts";

type LocalizedText = ReturnType<typeof verbatim>;

const feedLabel = (): LocalizedText => verbatim("RSS");

/** @stability experimental */
export const SiteFooter = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["footer"]["attr"]> => {
  const feed = Text(Link(html, { href: site.feedPath, quiet: true }), { size: "sm", caps: true });
  return Cluster(html.footer, { justify: "center", gap: "lg", padding: "lg" }).children(
    SocialLinkList(html),
    Visible(feed, { until: "sm" }).children(feedLabel()),
  );
};

/** @stability experimental */
export const FeedLink = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["aside"]["attr"]> => {
  const feed = Text(Link(html, { href: site.feedPath, quiet: true }), { size: "sm", caps: true });
  return Visible(Overlay(html.aside, { at: "bottom-end", fixed: true }), { from: "sm" })
    .attr("aria-label", messages.text("feedRegion"))
    .children(Morph(feed, "feed-link").children(feedLabel()));
};
