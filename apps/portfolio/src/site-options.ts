import { hrefOf } from "@r_masseater/plover";
import type { pages } from "@r_masseater/plover";
import { Array as Arr, pipe } from "effect";

import { AppRoute } from "#/config/index.ts";
import type { PagePath } from "#/config/index.ts";
import { categories, entries } from "#/entry/index.ts";
import { messages } from "#/messages.ts";

type PageHead = ReturnType<ReturnType<typeof pages>["headOf"]>;

/** @stability experimental */
export const notFoundHead = (): PageHead => ({
  title: messages.text("notFoundTitle"),
  description: messages.text("notFoundDescription"),
});

/**
 * @hime5 portfolio.site-options.prerender
 * @stability experimental
 */
export const PRERENDER: readonly PagePath[] = [
  hrefOf(AppRoute, AppRoute.Home()),
  hrefOf(AppRoute, AppRoute.Projects({ search: {} })),
  ...pipe(
    categories,
    Arr.map((category) =>
      hrefOf(AppRoute, AppRoute.Collection({ params: { category }, search: {} })),
    ),
  ),
  ...pipe(
    entries,
    Arr.map(({ category, slug }) =>
      hrefOf(AppRoute, AppRoute.Entry({ params: { category, slug } })),
    ),
  ),
];
