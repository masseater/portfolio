import { Array as Arr, Option, pipe } from "effect";
import type { Image, Root, RootContent } from "mdast";
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx";
import type { Plugin } from "unified";

/** @hime5 portfolio.remark-lead-image.pictured-components */
const PICTURED_COMPONENTS: ReadonlySet<string> = new Set(["Speech"]);

/** @hime5 portfolio.remark-lead-image.priority */
const PRIORITY = { name: "priority", value: "high" } as const;

const isImage = (node: RootContent): node is Image => node.type === "image";

const isPicturedComponent = (node: RootContent): node is MdxJsxFlowElement =>
  node.type === "mdxJsxFlowElement" && PICTURED_COMPONENTS.has(node.name ?? "");

const leadOf = (node: RootContent): Option.Option<Image | MdxJsxFlowElement> => {
  if (isImage(node) || isPicturedComponent(node)) {
    return Option.some(node);
  }
  if ("children" in node) {
    const children: readonly RootContent[] = node.children;
    return pipe(children, Arr.findFirst(leadOf));
  }
  return Option.none();
};

const prioritizedData = ({ data = {} }: Image): NonNullable<Image["data"]> => ({
  ...data,
  hProperties: { ...data.hProperties, [PRIORITY.name]: PRIORITY.value },
});

/** @stability experimental */
export const remarkLeadImage: Plugin<[], Root> = () => (tree) => {
  for (const node of Option.toArray(Arr.findFirst(tree.children, leadOf))) {
    if (node.type === "image") {
      node.data = prioritizedData(node);
    } else {
      node.attributes.push({ type: "mdxJsxAttribute", ...PRIORITY });
    }
  }
};
