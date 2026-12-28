import { browserTest } from "@r_masseater/msch/browser-test";
import { defineConfig } from "vite-plus";

export default defineConfig({
  ...browserTest({ width: 1000, height: 720 }),
});
