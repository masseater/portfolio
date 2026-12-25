import { portfolio } from "@r_masseater/cloudflare-site/portfolio";

export const staticSite = (
  baseDir: string,
): Readonly<Record<"basePath" | "siteUrl" | "displayHost" | "assetsDir", string>> => {
  const basePath = `/${baseDir}`;
  const { url } = portfolio();
  return {
    basePath,
    siteUrl: `${url}${basePath}`,
    displayHost: `${new URL(url).host}${basePath}`,
    assetsDir: `${baseDir}/assets`,
  };
};
