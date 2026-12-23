import { defineConfig } from "@r_masseater/msch";

export default defineConfig({
  msch: { usage: { endpoint: "https://telemetry.masseater.dev" } },
  fallow: {
    production: true,
    framework: [
      {
        name: "effect-ui-site",
        enablers: ["effect"],
        entryPointRole: "runtime",
        entryPoints: ["src/entry.{server,client}.ts"],
      },
    ],
    rules: {
      "coverage-gaps": "off",
    },
  },
  textlint: {
    filters: { allowlist: { allow: ["個人情報保護法", "国立情報学研究所", "Beat This!"] } },
  },
  run: { cache: { remote: { url: "https://task-cache.masseater.dev/projects" } } },
  skills: {
    "artouc/stop-describe-ui": {
      commit: "251a859f6e40645030e1ae69fa4b501c851eac9c",
      root: "skills",
      skills: ["stop-describing-ui"],
    },
    "Effect-TS/skills": {
      commit: "155c50c911f9c99c294ef8a4461981c5bbe6453e",
      root: "skills",
      skills: ["effect-ts"],
    },
  },
});
