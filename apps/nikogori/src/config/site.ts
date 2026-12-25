import { staticSite } from "static-site";

/** @hime5 nikogori.site.base-dir */
export const BASE_DIR = "nikogori";

export const {
  basePath: BASE_PATH,
  siteUrl: SITE_URL,
  displayHost: DISPLAY_HOST,
  assetsDir: ASSETS_DIR,
} = staticSite(BASE_DIR);

/** @hime5 nikogori.site.outdir */
export const OUTDIR = "dist";

/** @hime5 nikogori.site.pages */
export const PAGES = [
  "",
  "okitara-saiteita",
  "hikari-no-henji",
  "mada-atatakai",
  "mada-atatakai-v2",
] as const;
