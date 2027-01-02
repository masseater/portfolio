import { Option } from "effect";

import type { PagePath } from "./routes.ts";
import { externalSectionUrl, sectionPath } from "./sections.ts";
import type { Section } from "./sections.ts";

/**
 * @hime5 portfolio.config.section-target.link-target
 * @stability experimental
 */
export type LinkTarget =
  | Readonly<{ href: PagePath; external?: false }>
  | Readonly<{ href: string; external: true }>;

/** @stability experimental */
export const sectionTarget = (section: Section): LinkTarget =>
  Option.match(externalSectionUrl(section), {
    onNone: (): LinkTarget => ({ href: sectionPath(section) }),
    onSome: (href): LinkTarget => ({ href, external: true }),
  });
