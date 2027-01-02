import { WavyLink } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { site } from "#/config/index.ts";

/** @stability experimental */
export const SiteLogo = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["a"]["attr"]> =>
  WavyLink(html, { text: site.name, href: "/" });
