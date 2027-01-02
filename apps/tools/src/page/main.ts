import { toolMapOf } from "./draw-map.ts";

import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/commit-mono/400.css";
import "./page.css";

for (const svg of document.querySelectorAll<SVGSVGElement>(".arcs")) {
  for (const map of document.querySelectorAll<HTMLElement>(".map")) {
    const tools = toolMapOf(svg, map);
    tools.addUsers();
    tools.lightOnInput();
    globalThis.addEventListener("hashchange", tools.openNamed);
    new ResizeObserver(tools.placeCurves).observe(map);
    tools.openNamed();
  }
}
