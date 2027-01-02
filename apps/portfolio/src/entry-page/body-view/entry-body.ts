import { markdownViews } from "@r_masseater/entry-markdown/effect-ui";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { MarkdownModule } from "#/entry/index.ts";

import { Figure } from "./figure-view.ts";
import { Speech } from "./speech.ts";

/** @hime5 portfolio.entry-body.components */
const components = { ...markdownViews(), Figure, Speech };

/** @stability experimental */
export const entryBody = <Msg>({
  html,
  body,
}: Readonly<{ html: Html.H<Msg>; body: MarkdownModule }>): View.Children<Msg, never> =>
  body.default({ components })(html);
