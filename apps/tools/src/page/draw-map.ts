import { Option, pipe } from "effect";

import { userAdder } from "./add-users.ts";
import { edgesOf, toolAt, toolNamed, toolsOf } from "./edges.ts";
import { toolLight } from "./light-tool.ts";
import { curvePlacer } from "./place-curves.ts";

/** @hime5 tools.page.draw-map.tool-map */
type ToolMap = Readonly<{
  addUsers: () => void;
  lightOnInput: () => void;
  openNamed: () => void;
  placeCurves: () => void;
}>;

export const toolMapOf = (svg: SVGSVGElement, map: HTMLElement): ToolMap => {
  const edges = edgesOf(map);
  const light = toolLight(map, edges);
  const addTo = userAdder(edges);
  const opened = (): Option.Option<HTMLDetailsElement> =>
    Option.fromNullishOr(map.querySelector<HTMLDetailsElement>(".tool[open]"));
  const rest = (): void => {
    light(opened());
  };
  const follow = ({ target }: Event): void => {
    light(pipe(toolAt(target), Option.orElse(opened)));
  };
  return {
    addUsers: (): void => {
      for (const tool of toolsOf(map)) {
        addTo(tool);
      }
    },
    lightOnInput: (): void => {
      map.addEventListener("pointerover", follow);
      map.addEventListener("focusin", follow);
      map.addEventListener("pointerleave", rest);
      map.addEventListener("focusout", rest);
      map.addEventListener("toggle", rest, { capture: true });
    },
    openNamed: (): void => {
      for (const tool of Option.toArray(toolNamed(map, map.ownerDocument.location.hash))) {
        tool.open = true;
        tool.scrollIntoView({ block: "center" });
      }
    },
    placeCurves: curvePlacer(map, svg, edges),
  };
};
