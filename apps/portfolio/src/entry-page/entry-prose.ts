import { Prose } from "@r_masseater/plover/ui";
import { Option } from "effect";
import type { Html } from "effect/ui/html";

import { findLoadedBody } from "#/entry/index.ts";
import type { Entry } from "#/entry/index.ts";

import { entryBody } from "./body-view/index.ts";

/** @stability experimental */
export const EntryProse = <Msg>({
  html,
  entry,
}: Readonly<{ html: Html.H<Msg>; entry: Entry }>): ReturnType<Html.H<Msg>["div"]["attr"]> =>
  Prose(html.div)
    .attr("translate", "no")
    .children(
      Option.match(findLoadedBody(entry), {
        onNone: () => [],
        onSome: (body) => entryBody({ html, body }),
      }),
    );
