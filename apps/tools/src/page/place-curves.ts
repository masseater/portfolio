import { Array as Arr, pipe } from "effect";

import { svgElement, toolsOf } from "./edges.ts";
import type { Edge } from "./edges.ts";

/** @hime5 tools.page.place-curves.bend */
const BEND = { base: 14, perPixel: 0.42, max: 1.32 } as const;

/** @hime5 tools.page.place-curves.dot */
const DOT = { radius: 3, inset: 4 } as const;

/** @hime5 tools.page.place-curves.half */
const HALF = 2;

const middleOf = (tool: HTMLDetailsElement, top: number): number => {
  const box = (tool.querySelector(".name") ?? tool).getBoundingClientRect();
  return box.top + box.height / HALF - top;
};

const curve = (x: number, start: number, end: number): string => {
  const reach = Math.min(BEND.base + Math.abs(end - start) * BEND.perPixel, x * BEND.max);
  return `M${x} ${start}C${x - reach} ${start} ${x - reach} ${end} ${x} ${end}`;
};

const dotAt = (x: number, y: number): SVGCircleElement => {
  const dot = svgElement("circle");
  dot.setAttribute("cx", String(x));
  dot.setAttribute("cy", String(y));
  dot.setAttribute("r", String(DOT.radius));
  return dot;
};

export const placeCurves = (map: HTMLElement, svg: SVGSVGElement, edges: readonly Edge[]): void => {
  const { top } = map.getBoundingClientRect();
  const x = svg.getBoundingClientRect().width - DOT.inset;
  for (const { from, to, path } of edges) {
    path.setAttribute("d", curve(x, middleOf(from, top), middleOf(to, top)));
  }
  svg.replaceChildren(
    ...pipe(
      edges,
      Arr.map(({ path }) => path),
    ),
    ...pipe(
      toolsOf(map),
      Arr.map((tool) => dotAt(x, middleOf(tool, top))),
    ),
  );
};
