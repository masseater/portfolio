import { effectUiMarkdownPlugin } from "@r_masseater/entry-markdown/vite";
import { plover } from "@r_masseater/plover/vite";
import type { Plugin, PluginOption } from "vite-plus";

import { site } from "#/config/index.ts";
import { remarkSitePlugins } from "#/vite/markdown/index.ts";

import { afterBuild } from "./after-build.ts";
import { clientAssets } from "./client-assets.ts";
import { theme } from "./theme.ts";

const nodeDependenciesInTests = (): Plugin => ({
  name: "portfolio:node-dependencies-in-tests",
  apply: (_config, { mode }) => mode === "test",
  configEnvironment: {
    order: "post",
    handler: (_name, options): void => {
      options.resolve = { ...options.resolve, noExternal: [] };
    },
  },
});

export const portfolioPlugins = (): PluginOption[] => [
  effectUiMarkdownPlugin(remarkSitePlugins),
  ...clientAssets(),
  plover({
    name: site.name,
    theme,
    visibility: {
      origin: site.url,
      image: site.ogImage.path,
      indexed: true,
      routes: ["/", "/:category", "/:category/:slug", "/projects"],
    },
    optOut: { login: "Everyone reads the site without an account" },
  }),
  afterBuild(),
  nodeDependenciesInTests(),
];
