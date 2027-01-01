import { describe, expect, it } from "@effect/vitest";

import { staticSite } from "./static-site.ts";

describe(staticSite, () => {
  it("puts a site under its directory of masseater.dev", () => {
    expect(staticSite("tools")).toStrictEqual({
      basePath: "/tools",
      siteUrl: "https://masseater.dev/tools",
      displayHost: "masseater.dev/tools",
      assetsDir: "tools/assets",
    });
  });
});
