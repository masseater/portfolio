import { EmptyState } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";

/** @stability experimental */
export const EntryEmpty = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["div"]["attr"]> =>
  EmptyState(html, { title: messages.text("empty") });
