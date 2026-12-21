import { browserTest } from "@r_masseater/react-ui/browser-test/vite";
import { defineConfig } from "vite-plus";

export default defineConfig({
  ...browserTest({ width: 1000, height: 720 }),
});
