import { drawMap } from "./draw-map.ts";

import "./page.css";

for (const svg of document.querySelectorAll<SVGSVGElement>(".arcs")) {
  for (const map of document.querySelectorAll<HTMLElement>(".map")) {
    drawMap(svg, map);
  }
}
