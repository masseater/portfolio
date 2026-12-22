import { Array as Arr, Option, pipe } from "effect";
import type { mountBase } from "tactics-base";

import { externalSectionUrl, sectionMeta, sectionPath, sections, site } from "#/config/index.ts";
import type { Section } from "#/config/index.ts";
import { projects } from "#/project/index.ts";

type Brief = Parameters<ReturnType<typeof mountBase>>[0];

/** @hime5 portfolio.home.base.facilities */
const FACILITIES = {
  projects: "hangar",
  slog: "comms",
  sloppedia: "radar",
  nikogori: "paint",
  "ai-produced": "stage",
  blogs: "site",
} as const satisfies Record<Section, Brief["facilities"][number]["kind"]>;

const hrefOf = (section: Section): string =>
  Option.getOrElse(externalSectionUrl(section), () => sectionPath(section));

/**
 * @hime5 portfolio.home.base.lead
 * @stability experimental
 */
export const lead = { name: site.name, description: site.description } as const;

/**
 * @hime5 portfolio.home.base.facility-briefs
 * @stability experimental
 */
export const facilities: Brief["facilities"] = pipe(
  sections,
  Arr.map((section) => ({
    kind: FACILITIES[section],
    name: sectionMeta[section].title,
    description: sectionMeta[section].description,
    href: hrefOf(section),
  })),
);

/**
 * @hime5 portfolio.home.base.units
 * @stability experimental
 */
export const units: Brief["units"] = pipe(
  projects,
  Arr.map(({ name, tags, description, href }) => ({
    name,
    kind: Option.getOrElse(Arr.head(tags), () => "site"),
    description,
    href,
  })),
);
