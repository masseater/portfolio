import { Option, pipe } from "effect";

import { addUsers } from "./add-users.ts";
import { edgesOf, toolAt, toolNamed, toolsOf } from "./edges.ts";
import type { Edge } from "./edges.ts";
import { lightTool } from "./light-tool.ts";
import { placeCurves } from "./place-curves.ts";

const openNamed = (map: HTMLElement): void => {
  for (const tool of Option.toArray(toolNamed(map, location.hash))) {
    tool.open = true;
    tool.scrollIntoView({ block: "center" });
  }
};

const lightOnInput = (map: HTMLElement, edges: readonly Edge[]): void => {
  const opened = (): Option.Option<HTMLDetailsElement> =>
    Option.fromNullishOr(map.querySelector<HTMLDetailsElement>(".tool[open]"));
  const rest = (): void => {
    lightTool(map, edges, opened());
  };
  const follow = ({ target }: Event): void => {
    lightTool(map, edges, pipe(toolAt(target), Option.orElse(opened)));
  };
  map.addEventListener("pointerover", follow);
  map.addEventListener("focusin", follow);
  map.addEventListener("pointerleave", rest);
  map.addEventListener("focusout", rest);
  map.addEventListener("toggle", rest, { capture: true });
};

export const drawMap = (svg: SVGSVGElement, map: HTMLElement): void => {
  const edges = edgesOf(map);
  for (const tool of toolsOf(map)) {
    addUsers(tool, edges);
  }
  lightOnInput(map, edges);
  globalThis.addEventListener("hashchange", () => {
    openNamed(map);
  });
  new ResizeObserver(() => {
    placeCurves(map, svg, edges);
  }).observe(map);
  openNamed(map);
};
