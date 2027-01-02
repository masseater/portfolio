import { Effect } from "effect";
import type { Page } from "puppeteer-core";

import { attempt } from "#/measure-zoom/attempt.ts";
import type { BrowserError } from "#/measure-zoom/attempt.ts";

/** @hime5 holons.probe.page-recording */
export type PageRecording = Readonly<{
  inputs: unknown[];
  frames: number[];
  entries: unknown[];
  commits: unknown[];
}>;

/** @hime5 holons.probe.page-reading */
export type PageReading = Readonly<{
  recording: PageRecording;
  now: number;
  viewBox: string;
  devicePixelRatio: number;
}>;

declare global {
  var holonsZoomBench: PageRecording;
}

export const startRecording = (page: Page): Effect.Effect<void, BrowserError> =>
  attempt(() =>
    page.evaluateOnNewDocument(() => {
      globalThis.holonsZoomBench = { inputs: [], frames: [], entries: [], commits: [] };
    }),
  ).pipe(Effect.asVoid);

export const recordInputs = (page: Page): Effect.Effect<void, BrowserError> =>
  attempt(() =>
    page.evaluateOnNewDocument(() => {
      const { inputs } = globalThis.holonsZoomBench;
      const NO_DELTA = 0;
      const NO_ID = "";
      const idOf = (target: EventTarget | null): string => {
        if (target instanceof Element) {
          return target.id;
        }
        return NO_ID;
      };
      const record = (event: Readonly<MouseEvent>, deltaY: number): void => {
        inputs.push({
          type: event.type,
          target: idOf(event.target),
          deltaY,
          ctrlKey: event.ctrlKey,
          firedAt: event.timeStamp,
          handledAt: performance.now(),
        });
      };
      const options = { capture: true, passive: true };
      addEventListener(
        "wheel",
        (event) => {
          record(event, event.deltaY);
        },
        options,
      );
      for (const type of ["click", "dblclick"]) {
        addEventListener(
          type,
          (event) => {
            if (event instanceof MouseEvent) {
              record(event, NO_DELTA);
            }
          },
          options,
        );
      }
    }),
  ).pipe(Effect.asVoid);

export const recordFrames = (page: Page): Effect.Effect<void, BrowserError> =>
  attempt(() =>
    page.evaluateOnNewDocument(() => {
      const { frames } = globalThis.holonsZoomBench;
      const frame = (time: number): void => {
        frames.push(time);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }),
  ).pipe(Effect.asVoid);

export const recordEntries = (page: Page): Effect.Effect<void, BrowserError> =>
  attempt(() =>
    page.evaluateOnNewDocument(() => {
      const { entries } = globalThis.holonsZoomBench;
      const EVENT_THRESHOLD_MS = 16;
      const eventTiming: PerformanceObserverInit & Readonly<{ durationThreshold: number }> = {
        type: "event",
        buffered: true,
        durationThreshold: EVENT_THRESHOLD_MS,
      };
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const json: unknown = entry.toJSON();
          entries.push(json);
        }
      });
      observer.observe({ type: "long-animation-frame", buffered: true });
      observer.observe({ type: "longtask", buffered: true });
      observer.observe(eventTiming);
    }),
  ).pipe(Effect.asVoid);

export const recordCommits = (page: Page): Effect.Effect<void, BrowserError> =>
  attempt(() =>
    page.evaluateOnNewDocument(() => {
      const { commits } = globalThis.holonsZoomBench;
      const observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.target instanceof Element) {
            commits.push({
              at: performance.now(),
              viewBox: record.target.getAttribute("viewBox") ?? "",
            });
          }
        }
      });
      observer.observe(document, { subtree: true, attributeFilter: ["viewBox"] });
    }),
  ).pipe(Effect.asVoid);

export const readPage = (page: Page): Effect.Effect<PageReading, BrowserError> =>
  attempt(() =>
    page.evaluate(() => {
      const NO_VIEWBOX = "";
      const viewBoxNow = (): string => {
        const map = document.querySelector("#map");
        if (map === null) {
          return NO_VIEWBOX;
        }
        return map.getAttribute("viewBox") ?? NO_VIEWBOX;
      };
      return {
        recording: globalThis.holonsZoomBench,
        now: performance.now(),
        viewBox: viewBoxNow(),
        devicePixelRatio,
      };
    }),
  );
