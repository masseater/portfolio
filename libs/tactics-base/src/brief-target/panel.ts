import { trimSlashes } from "@r_masseater/quinvaro";
import { Array as Arr, Number as Num, Option, pipe, Record, String as Str } from "effect";

import type { Form } from "#/form.ts";

/** @hime5 tactics-base.panel.card */
export type Card = Readonly<{
  form: Form;
  label: string;
  name: string;
  description: string;
  accent: string;
  go: Option.Option<string>;
}>;

/** @hime5 tactics-base.panel.frame */
export type Frame = Readonly<{ left: number; top: number; width: number; height: number }>;

/** @hime5 tactics-base.panel.placement */
export type Placement =
  | Readonly<{ status: "band"; slide: number; acts: boolean }>
  | Readonly<{ status: "hidden" }>
  | Readonly<{
      status: "window";
      shown: boolean;
      acts: boolean;
      frame: Frame;
      corner: Readonly<{ right: number; bottom: number }>;
    }>;

/** @hime5 tactics-base.panel.handlers */
export type Handlers = Readonly<{ back: () => void; go: (event: MouseEvent) => void }>;

/** @hime5 tactics-base.panel.panel */
export type Panel = Readonly<{
  show: (card: Option.Option<Card>) => void;
  place: (placement: Placement) => void;
  follow: () => void;
  listen: (handlers: Handlers) => () => void;
  dispose: () => void;
}>;

/** @hime5 tactics-base.panel.info-window */
type InfoWindow = Readonly<{
  root: HTMLElement;
  fill: (card: Card) => void;
  place: (placement: Placement) => void;
}>;

/** @hime5 tactics-base.panel.acts */
type Acts = Readonly<{
  root: HTMLElement;
  back: HTMLButtonElement;
  go: HTMLAnchorElement;
  fill: (card: Card) => void;
  place: (placement: Placement) => void;
}>;

/** @hime5 tactics-base.panel.part-maker */
type PartMaker = <Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  names: { readonly className: string },
  ...children: readonly (Node | string)[]
) => HTMLElementTagNameMap[Tag];

/** @hime5 tactics-base.panel.words */
const WORDS = {
  unit: { to: "出撃先", go: "出撃" },
  facility: { to: "行き先", go: "入る" },
  back: "戻る",
} as const;

/** @hime5 tactics-base.panel.keys */
const KEYS = { back: "Esc", go: "Enter" } as const;

/** @hime5 tactics-base.panel.glyph */
const GLYPH = { narrowest: 255, wide: 1, narrow: 0.5, long: 8.5 } as const;

/** @hime5 tactics-base.panel.web-prefix */
const WEB_PREFIX = "www.";

/** @hime5 tactics-base.panel.hidden-slide */
const HIDDEN_SLIDE = 0;

/** @hime5 tactics-base.panel.first-letter */
const FIRST_LETTER = 0;

/** @hime5 tactics-base.panel.no-text */
const NO_TEXT = "";

const widthOf = (letter: string): number => {
  if (Option.exists(Str.codePointAt(FIRST_LETTER)(letter), (point) => point > GLYPH.narrowest)) {
    return GLYPH.wide;
  }
  return GLYPH.narrow;
};

const sizeOf = (name: string): string => {
  if (pipe(Arr.fromIterable(name), Arr.map(widthOf), Num.sumAll) > GLYPH.long) {
    return "small";
  }
  return "large";
};

const withoutWebPrefix = (host: string): string => {
  if (Str.startsWith(WEB_PREFIX)(host)) {
    return Str.slice(WEB_PREFIX.length)(host);
  }
  return host;
};

const destinationIn =
  (base: string) =>
  (href: string): string => {
    const url = new URL(href, base);
    return `${withoutWebPrefix(url.host)}${trimSlashes({ trailing: true })(url.pathname)}${url.hash}`;
  };

const announcementOf = (card: Option.Option<Card>): string =>
  pipe(
    card,
    Option.map(({ name, label, description }) => `${name}（${label}） ${description}`),
    Option.getOrElse(() => NO_TEXT),
  );

const partIn =
  (page: Document): PartMaker =>
  (tag, names, ...children) => {
    const element = Object.assign(page.createElement(tag), names);
    element.append(...children);
    return element;
  };

const buildInfo = (part: PartMaker): InfoWindow => {
  const label = part("p", { className: "tactics-base-info-label" });
  const name = part("h2", { className: "tactics-base-info-name" });
  const text = part("p", { className: "tactics-base-info-text" });
  const toLabel = part("b", { className: "tactics-base-info-to-label" });
  const toValue = part("span", { className: "tactics-base-info-to-value" });
  const to = part("p", { className: "tactics-base-info-to" }, toLabel, toValue);
  const rule = part("div", { className: "tactics-base-info-rule" });
  const root = part("section", { className: "tactics-base-info" }, label, name, rule, text, to);
  root.hidden = true;
  return {
    root,
    fill: (card): void => {
      root.dataset["form"] = card.form;
      root.style.setProperty("--accent", card.accent);
      label.textContent = card.label;
      name.textContent = card.name;
      name.dataset["size"] = sizeOf(card.name);
      text.textContent = card.description;
      toLabel.textContent = WORDS[card.form].to;
      to.hidden = Option.isNone(card.go);
      toValue.textContent = pipe(
        card.go,
        Option.map(destinationIn(root.baseURI)),
        Option.getOrElse(() => NO_TEXT),
      );
    },
    place: (placement): void => {
      root.hidden = true;
      if (placement.status === "band") {
        root.hidden = placement.slide <= HIDDEN_SLIDE;
        root.style.setProperty("--slide", String(placement.slide));
      }
      if (placement.status === "window") {
        root.hidden = !placement.shown;
        for (const [edge, length] of Record.toEntries(placement.frame)) {
          root.style.setProperty(`--frame-${edge}`, `${length}px`);
        }
      }
    },
  };
};

const buildActs = (part: PartMaker): Acts => {
  const word = part("span", { className: "tactics-base-acts-word" });
  const goKey = part("kbd", { className: "tactics-base-acts-key" }, KEYS.go);
  const go = part("a", { className: "tactics-base-acts-go" }, goKey, word);
  const backKey = part("kbd", { className: "tactics-base-acts-key" }, KEYS.back);
  const back = part("button", { className: "tactics-base-acts-back" }, backKey, WORDS.back);
  const root = part("div", { className: "tactics-base-acts" }, back, go);
  back.type = "button";
  root.hidden = true;
  return {
    root,
    back,
    go,
    fill: (card): void => {
      root.dataset["form"] = card.form;
      word.textContent = WORDS[card.form].go;
      go.hidden = Option.isNone(card.go);
      go.removeAttribute("href");
      for (const href of Option.toArray(card.go)) {
        go.href = href;
      }
    },
    place: (placement): void => {
      root.hidden = placement.status === "hidden" || !placement.acts;
      if (placement.status === "window") {
        for (const [edge, length] of Record.toEntries(placement.corner)) {
          root.style.setProperty(`--corner-${edge}`, `${length}px`);
        }
      }
    },
  };
};

export const createPanel = (host: HTMLElement): Panel => {
  const part = partIn(host.ownerDocument);
  const info = buildInfo(part);
  const acts = buildActs(part);
  const live = part("p", { className: "tactics-base-live" });
  live.setAttribute("aria-live", "polite");
  host.append(live);
  let filled = false;
  return {
    listen: ({ back, go }) => {
      acts.back.addEventListener("click", back);
      acts.go.addEventListener("click", go);
      return () => {
        acts.back.removeEventListener("click", back);
        acts.go.removeEventListener("click", go);
      };
    },
    show: (card): void => {
      live.textContent = announcementOf(card);
      for (const shown of Option.toArray(card)) {
        info.fill(shown);
        acts.fill(shown);
        if (!filled) {
          live.before(info.root, acts.root);
        }
        filled = true;
      }
    },
    place: (placement): void => {
      if (filled) {
        info.place(placement);
        acts.place(placement);
      }
    },
    follow: (): void => {
      if (acts.go.hidden === false) {
        acts.go.click();
      }
    },
    dispose: (): void => {
      info.root.remove();
      acts.root.remove();
      live.remove();
    },
  };
};
