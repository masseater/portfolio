import remarkDirective from "remark-directive";
import type { PluggableList } from "unified";

import { remarkDialogue } from "./remark-dialogue.ts";
import { remarkFigure } from "./remark-figure.ts";
import { remarkLeadImage } from "./remark-lead-image.ts";

/** @hime5 portfolio.remark-plugins.remark-site-plugins */
export const remarkSitePlugins: PluggableList = [
  remarkDirective,
  remarkFigure,
  remarkDialogue,
  remarkLeadImage,
];
