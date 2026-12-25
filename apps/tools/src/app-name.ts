import { appNamed } from "@r_masseater/workers-otel/app-name";

/** @hime5 tools.app-name.app-name */
export const APP_NAME = "masseater-dev-tools";

export const { requireAppPrefix } = appNamed(APP_NAME);
