import { defineConfig, definePreset } from "@r_masseater/msch";

export default defineConfig({
  presets: {
    "usage-report": { endpoint: "https://telemetry.masseater.dev" },
    "local/portfolio-prose": definePreset({
      reason: "作品の説明に出る固有名詞は、表記の規則から外す",
      parts: {
        textlint: {
          filters: { allowlist: { allow: ["個人情報保護法", "国立情報学研究所", "Beat This!"] } },
        },
      },
    }),
  },
  run: { cache: { remote: { url: "https://task-cache.masseater.dev/projects" } } },
  skills: {
    "artouc/stop-describe-ui": {
      commit: "251a859f6e40645030e1ae69fa4b501c851eac9c",
      root: "skills",
      skills: ["stop-describing-ui"],
    },
  },
});
