import { Array as Arr, Option, pipe } from "effect";

/** @hime5 tools.page.edges.svg */
const SVG = "http://www.w3.org/2000/svg";

/** @hime5 tools.page.edges.edge */
export type Edge = Readonly<{
  from: HTMLDetailsElement;
  to: HTMLDetailsElement;
  path: SVGPathElement;
}>;

export const svgElement = <Name extends keyof SVGElementTagNameMap>(
  owner: Element,
  name: Name,
): SVGElementTagNameMap[Name] => owner.ownerDocument.createElementNS(SVG, name);

export const toolsOf = (map: HTMLElement): readonly HTMLDetailsElement[] =>
  Arr.fromIterable(map.querySelectorAll<HTMLDetailsElement>(".tool"));

export const toolAt = (target: EventTarget | null): Option.Option<HTMLDetailsElement> =>
  pipe(
    Option.fromNullishOr(target),
    Option.filter((node) => node instanceof Element),
    Option.flatMap((node) => Option.fromNullishOr(node.closest<HTMLDetailsElement>(".tool"))),
  );

export const toolNamed = (map: HTMLElement, hash: string): Option.Option<HTMLDetailsElement> =>
  pipe(
    toolsOf(map),
    Arr.findFirst(({ id }) => `#${id}` === hash),
  );

export const edgesOf = (map: HTMLElement): readonly Edge[] =>
  pipe(
    Arr.fromIterable(map.querySelectorAll<HTMLAnchorElement>(".uses a")),
    Arr.flatMap((link) =>
      pipe(
        Option.all({ from: toolAt(link), to: toolNamed(map, link.hash) }),
        Option.map(({ from, to }) => ({ from, to, path: svgElement(map, "path") })),
        Option.toArray,
      ),
    ),
  );
