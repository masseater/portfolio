import { Text } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

/** @hime5 portfolio.arrow.glyphs */
const GLYPHS = { back: "←", tile: "→" } as const;

/** @stability experimental */
export const Arrow = <Msg>({
  html,
  variant,
}: Readonly<{ html: Html.H<Msg>; variant: keyof typeof GLYPHS }>): ReturnType<
  Html.H<Msg>["span"]["attr"]
> => Text(html.span, { quiet: true }).attr("aria-hidden", "true").children(GLYPHS[variant]);
