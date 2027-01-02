import { Array as Arr, Option, pipe } from "effect";
import type { mountBase } from "tactics-base";

import { sectionMeta, sectionTarget, sections, site } from "#/config/index.ts";
import type { LinkTarget, Section } from "#/config/index.ts";
import { projects } from "#/project/index.ts";

type Brief = Parameters<typeof mountBase>[1];

/** @hime5 portfolio.home.base.facilities */
const FACILITIES = {
  projects: "hangar",
  slog: "comms",
  sloppedia: "radar",
  nikogori: "paint",
  "ai-produced": "stage",
  blogs: "site",
} as const satisfies Record<Section, Brief["facilities"][number]["kind"]>;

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
    href: sectionTarget(section).href,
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

/**
 * @hime5 portfolio.home.base.destination
 * @stability experimental
 */
export type Destination = Readonly<{ name: string; description: string; target: LinkTarget }>;

/**
 * @hime5 portfolio.home.base.section-destinations
 * @stability experimental
 */
export const sectionDestinations: readonly Destination[] = pipe(
  sections,
  Arr.map((section) => ({
    name: sectionMeta[section].title,
    description: sectionMeta[section].description,
    target: sectionTarget(section),
  })),
);

/**
 * @hime5 portfolio.home.base.project-destinations
 * @stability experimental
 */
export const projectDestinations: readonly Destination[] = pipe(
  projects,
  Arr.map(({ name, description, href }) => ({
    name,
    description,
    target: { href, external: true },
  })),
);
