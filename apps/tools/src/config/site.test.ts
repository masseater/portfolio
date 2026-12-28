import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, Option, pipe } from "effect";

import { BASE_DIR } from "./site.ts";

/** @hime5 tools.site.test.timeout-ms */
const TIMEOUT_MS = 20_000;

/** @hime5 tools.site.test.curve */
const CURVE = ".arcs path[d]";

/** @hime5 tools.site.test.framed */
const framed = Effect.callback<HTMLIFrameElement>((resume) => {
  const frame = document.createElement("iframe");
  frame.addEventListener("load", () => {
    resume(Effect.succeed(frame));
  });
  frame.src = `/pages/${BASE_DIR}/`;
  document.body.append(frame);
});

/** @hime5 tools.site.test.loaded */
const loaded = Effect.gen(function* loaded() {
  const { contentDocument } = yield* framed;
  const page = Option.getOrThrow(Option.fromNullishOr(contentDocument));
  while (page.querySelector(CURVE) === null) {
    yield* Effect.sleep("50 millis");
  }
  return page;
});

const only = (page: Document, selector: string): Element =>
  Option.getOrThrow(Option.fromNullishOr(page.querySelector(selector)));

const idsOf = (page: Document, selector: string): readonly string[] =>
  pipe(
    Arr.fromIterable(page.querySelectorAll(selector)),
    Arr.map(({ id }) => id),
  );

describe("page", () => {
  it.live(
    "links only to ids that exist",
    () =>
      Effect.gen(function* links() {
        const page = yield* loaded;
        const ids = new Set(
          pipe(
            idsOf(page, "[id]"),
            Arr.map((id) => `#${id}`),
          ),
        );
        const missing = pipe(
          Arr.fromIterable(page.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')),
          Arr.map(({ hash }) => hash),
          Arr.filter((hash) => !ids.has(hash)),
        );

        expect(missing).toStrictEqual([]);
      }),
    TIMEOUT_MS,
  );

  it.live(
    "names every section after a heading that exists",
    () =>
      Effect.gen(function* labels() {
        const page = yield* loaded;
        const ids = new Set(idsOf(page, "[id]"));
        const missing = pipe(
          Arr.fromIterable(page.querySelectorAll("[aria-labelledby]")),
          Arr.map((section) => section.getAttribute("aria-labelledby") ?? ""),
          Arr.filter((id) => !ids.has(id)),
        );

        expect(missing).toStrictEqual([]);
      }),
    TIMEOUT_MS,
  );
});

describe("map", () => {
  it.live(
    "draws as many curves as the rows name tools, once from each side",
    () =>
      Effect.gen(function* curves() {
        const page = yield* loaded;
        const drawn = page.querySelectorAll(CURVE).length;

        expect(page.querySelectorAll(".uses a")).toHaveLength(drawn + drawn);
      }),
    TIMEOUT_MS,
  );

  it.live(
    "marks what the chosen tool uses and what uses it",
    () =>
      Effect.gen(function* marks() {
        const page = yield* loaded;
        only(page, "#vpa summary").dispatchEvent(new Event("pointerover", { bubbles: true }));

        expect(idsOf(page, ".tool.self")).toStrictEqual(["vpa"]);
        expect(idsOf(page, ".tool.out")).toContain("pnpm-files");
        expect(idsOf(page, ".tool.in")).toContain("msch");
      }),
    TIMEOUT_MS,
  );
});
