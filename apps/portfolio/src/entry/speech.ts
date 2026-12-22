import { drawChildren } from "@r_masseater/entry-markdown/effect-ui";
import { verbatim } from "@r_masseater/plover";
import { Cluster, Image, Stack, Surface, Text, tones } from "@r_masseater/plover/ui";
import type { Mark } from "@r_masseater/plover/ui";

import { speakers } from "#/entry/speaker.ts";
import type { Side, Speaker } from "#/entry/speaker.ts";

import type { Child, Component } from "./markdown.ts";

type ImagePriority = NonNullable<Parameters<typeof Image>[1]["priority"]>;

type RegisteredTone = Parameters<typeof Mark>[1]["tone"];

/**
 * @hime5 portfolio.entry.speech.speech-props
 * @stability experimental
 */
export type SpeechProps = Readonly<{
  speaker: Speaker;
  priority?: ImagePriority;
  children?: Child;
}>;

/** @hime5 portfolio.speech.avatar-size */
const AVATAR_SIZE = 40;

const BUBBLE_TONE = { start: tones().card, end: tones().muted } as const satisfies Record<
  Side,
  RegisteredTone
>;

/** @stability experimental */
export const Speech: Component<SpeechProps> =
  ({ speaker, priority = "lazy", children }) =>
  (html) => {
    const { name, avatar, side } = speakers[speaker];
    const face = Image(html, {
      src: avatar,
      alt: verbatim(""),
      round: true,
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      priority,
    });
    const caption = Stack(html.figcaption, { gap: "xs", align: "center" });
    const bubble = Surface(html.div, { tone: BUBBLE_TONE[side], padding: "md" }).children(
      ...drawChildren(html)(children),
    );
    return [
      Cluster(html.figure, {
        gap: "sm",
        align: "start",
        nowrap: true,
        reverse: side === "end",
      }).children(Text(caption, { size: "xs", quiet: true }).children(face, name), bubble),
    ];
  };
