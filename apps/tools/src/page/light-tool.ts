import { Array as Arr, Option, pipe } from "effect";

import { toolsOf } from "./edges.ts";
import type { Edge } from "./edges.ts";

/** @hime5 tools.page.light-tool.chosen */
type Chosen = Option.Option<HTMLDetailsElement>;

const usedBy = (edges: readonly Edge[], chosen: Chosen): ReadonlySet<HTMLDetailsElement> =>
  new Set(
    pipe(
      edges,
      Arr.filter(({ from }) => Option.contains(chosen, from)),
      Arr.map(({ to }) => to),
    ),
  );

const usersOf = (edges: readonly Edge[], chosen: Chosen): ReadonlySet<HTMLDetailsElement> =>
  new Set(
    pipe(
      edges,
      Arr.filter(({ to }) => Option.contains(chosen, to)),
      Arr.map(({ from }) => from),
    ),
  );

export const toolLight =
  (map: HTMLElement, edges: readonly Edge[]): ((chosen: Chosen) => void) =>
  (chosen) => {
    map.toggleAttribute("data-active", Option.isSome(chosen));
    const out = usedBy(edges, chosen);
    const users = usersOf(edges, chosen);
    for (const tool of toolsOf(map)) {
      tool.classList.toggle("self", Option.contains(chosen, tool));
      tool.classList.toggle("out", out.has(tool));
      tool.classList.toggle("in", users.has(tool));
    }
    for (const { from, to, path } of edges) {
      path.classList.toggle("out", Option.contains(chosen, from));
      path.classList.toggle("in", Option.contains(chosen, to));
    }
  };
