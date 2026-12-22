import { page, verbatim } from "@r_masseater/plover";
import type { pages } from "@r_masseater/plover";

import { sectionMeta, site } from "#/config/index.ts";
import type { AppRoute } from "#/config/index.ts";
import { HomePage } from "#/home/index.ts";
import { ProjectsPage } from "#/projects/index.ts";

/**
 * @hime5 portfolio.section-pages.section-pages
 * @stability experimental
 */
export const sectionPages: Pick<
  Parameters<typeof pages<typeof AppRoute, "private">>[1]["pages"],
  "Home" | "Projects"
> = {
  Home: page(HomePage, {
    head: () => ({ title: verbatim(site.name), description: verbatim(site.description) }),
  }),
  Projects: page(ProjectsPage, {
    props: ({ search }) => ({ tag: search.tag }),
    head: () => ({
      title: verbatim(sectionMeta.projects.title),
      description: verbatim(sectionMeta.projects.description),
    }),
  }),
};
