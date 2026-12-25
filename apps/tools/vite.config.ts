import { ownerSiteRun, servesPage } from "@r_masseater/cloudflare-site/run-tasks";
import { ogImageTags } from "@r_masseater/og-card/head";
import { siteOgImage } from "@r_masseater/og-card/vite";
import { browserTest } from "@r_masseater/react-ui/browser-test/vite";
import { staticPageHeaders } from "@r_masseater/workers-otel/security-headers/vite";
import { defineConfig } from "vite-plus";

import { ASSETS_DIR, BASE_DIR, DISPLAY_HOST, OUTDIR, SITE_URL } from "./src/config/index.ts";

/** @hime5 tools.vite.config.name */
const NAME = "Tools by masseater";

/** @hime5 tools.vite.config.description */
const DESCRIPTION = "One person’s toolchain from lint to music";

/** @hime5 tools.vite.config.browser */
const browser = browserTest({ width: 1200, height: 800 });

export default defineConfig({
  msch: {
    devDependencies: {
      "@r_masseater/workers-otel and plover list the OpenTelemetry packages as peers": {
        use: ["instrumentation"],
      },
    },
  },
  ...browser,
  test: { ...browser.test, root: import.meta.dirname, include: ["src/**/*.test.ts"] },
  run: ownerSiteRun([servesPage({ url: `${SITE_URL}/`, marker: NAME })]),
  root: "pages",
  build: {
    outDir: `../${OUTDIR}`,
    emptyOutDir: true,
    assetsDir: ASSETS_DIR,
    assetsInlineLimit: 0,
    rolldownOptions: {
      input: decodeURIComponent(new URL(`pages/${BASE_DIR}/index.html`, import.meta.url).pathname),
    },
  },
  plugins: [
    siteOgImage({
      name: NAME,
      description: DESCRIPTION,
      host: DISPLAY_HOST,
      paper: "#f2f4f0",
      ink: "#17201a",
      subtle: "#55635a",
      face: "sans",
      ornament: "frame",
      directory: BASE_DIR,
    }),
    staticPageHeaders({
      assetsDir: ASSETS_DIR,
      home: BASE_DIR,
      scriptSources: {},
      permissions: {},
      headTags: ogImageTags({ siteUrl: SITE_URL, alt: NAME }),
    }),
  ],
});
