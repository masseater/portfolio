import { TopBar } from "@r_masseater/plover/ui";
import type { Option } from "effect";
import type { Html } from "effect/ui/html";

import type { Section } from "#/config/index.ts";
import { SectionLinkList, SiteLogo } from "#/shell/site-nav/index.ts";

/** @stability experimental */
export const SiteHeader = <Msg>({
  html,
  current,
}: Readonly<{ html: Html.H<Msg>; current: Option.Option<Section> }>): ReturnType<
  Html.H<Msg>["header"]["attr"]
> => TopBar(html.header).children(SiteLogo(html), SectionLinkList({ html, current }));
