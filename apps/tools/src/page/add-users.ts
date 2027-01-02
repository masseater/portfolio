import { Array as Arr, pipe } from "effect";

import type { Edge } from "./edges.ts";

const linkTo = (page: Document, { id }: HTMLDetailsElement): HTMLAnchorElement => {
  const link = page.createElement("a");
  link.href = `#${id}`;
  link.textContent = id;
  return link;
};

const lineOf = (page: Document, users: readonly HTMLDetailsElement[]): HTMLParagraphElement => {
  const label = page.createElement("span");
  label.textContent = "Used by";
  const line = page.createElement("p");
  line.className = "uses";
  line.append(
    label,
    ...pipe(
      users,
      Arr.map((user) => linkTo(page, user)),
    ),
  );
  return line;
};

export const userAdder =
  (edges: readonly Edge[]): ((tool: HTMLDetailsElement) => void) =>
  (tool) => {
    const users = pipe(
      edges,
      Arr.filter(({ to }) => to === tool),
      Arr.map(({ from }) => from),
    );
    if (Arr.isReadonlyArrayEmpty(users)) {
      return;
    }
    for (const links of tool.querySelectorAll(".links")) {
      links.before(lineOf(tool.ownerDocument, users));
    }
  };
