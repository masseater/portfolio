import { Array as Arr, pipe } from "effect";

import type { Edge } from "./edges.ts";

const linkTo = ({ id }: HTMLDetailsElement): HTMLAnchorElement => {
  const link = document.createElement("a");
  link.href = `#${id}`;
  link.textContent = id;
  return link;
};

const lineOf = (users: readonly HTMLDetailsElement[]): HTMLParagraphElement => {
  const label = document.createElement("span");
  label.textContent = "Used by";
  const line = document.createElement("p");
  line.className = "uses";
  line.append(label, ...pipe(users, Arr.map(linkTo)));
  return line;
};

export const addUsers = (tool: HTMLDetailsElement, edges: readonly Edge[]): void => {
  const users = pipe(
    edges,
    Arr.filter(({ to }) => to === tool),
    Arr.map(({ from }) => from),
  );
  if (Arr.isReadonlyArrayEmpty(users)) {
    return;
  }
  for (const links of tool.querySelectorAll(".links")) {
    links.before(lineOf(users));
  }
};
