import { verbatim } from "@r_masseater/plover";
import { Cluster, Link, Morph, Text } from "@r_masseater/plover/ui";
import { Array as Arr, pipe } from "effect";
import type { Html } from "effect/ui/html";

import { socialLinks } from "./social-links.ts";

/** @stability experimental */
export const SocialLinkList = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["ul"]["attr"]> =>
  Text(Cluster(html.ul, { justify: "center", gap: "lg" }), { size: "sm", caps: true }).children(
    pipe(
      socialLinks,
      Arr.map(({ label, href, transition }) =>
        html.li
          .key(href)
          .children(
            Morph(
              Link(html, { href, external: true, quiet: true }).attr("translate", "no"),
              transition,
            ).children(verbatim(label)),
          ),
      ),
    ),
  );
