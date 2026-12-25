import { staticSite } from "static-site";

/** @hime5 tools.site.base-dir */
export const BASE_DIR = "tools";

export const {
  basePath: BASE_PATH,
  siteUrl: SITE_URL,
  displayHost: DISPLAY_HOST,
  assetsDir: ASSETS_DIR,
} = staticSite(BASE_DIR);

/** @hime5 tools.site.outdir */
export const OUTDIR = "dist";
