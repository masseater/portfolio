import { Array as Arr, Effect, Option, pipe } from "effect";
import { MathUtils } from "three";

/** @hime5 tactics-base.fit.fit */
export type Fit = Readonly<{
  width: number;
  height: number;
  zoom: number;
  aspect: number;
  wide: boolean;
  dot: number;
}>;

/** @hime5 tactics-base.fit.dot */
const DOT = 2;

/** @hime5 tactics-base.fit.least */
const LEAST = 16;

/** @hime5 tactics-base.fit.slack */
const SLACK = 0.02;

/** @hime5 tactics-base.fit.limit */
const LIMIT = 4096;

/** @hime5 tactics-base.fit.sharpest */
const SHARPEST = 8;

/** @hime5 tactics-base.fit.least-zoom */
const LEAST_ZOOM = 1;

/** @hime5 tactics-base.fit.draft */
const DRAFT = {
  wide: { width: 1440, height: 900 },
  tall: { width: 390, height: 844 },
  least: 0.62,
  most: 1.6,
} as const;

const isEnough = (zoom: number): boolean =>
  globalThis.matchMedia(`(max-resolution: ${(zoom + SLACK) / DOT}dppx)`).matches;

const sharpness = (): number =>
  pipe(
    Arr.range(DOT, SHARPEST),
    Arr.findFirst(isEnough),
    Option.getOrElse(() => SHARPEST),
  );

const typeScale = (host: HTMLElement, wide: boolean): number => {
  if (wide) {
    return Math.min(host.clientWidth / DRAFT.wide.width, host.clientHeight / DRAFT.wide.height);
  }
  return Math.min(host.clientWidth / DRAFT.tall.width, host.clientHeight / DRAFT.tall.height);
};

const shapeOf = (wide: boolean): "tall" | "wide" => {
  if (wide) {
    return "wide";
  }
  return "tall";
};

export const fitOf = (host: HTMLElement): Fit => {
  const width = Math.max(LEAST, Math.round(host.clientWidth / DOT));
  const height = Math.max(LEAST, Math.round(host.clientHeight / DOT));
  const most = Math.floor(LIMIT / Math.max(width, height));
  const cappedZoom = Math.min(sharpness(), most);
  return {
    width,
    height,
    zoom: Math.max(LEAST_ZOOM, cappedZoom),
    aspect: width / height,
    wide: width >= height,
    dot: DOT,
  };
};

/** @hime5 tactics-base.fit.easel */
type Easel = Readonly<{ host: HTMLElement; canvas: HTMLCanvasElement }>;

export const stretch = ({ host, canvas }: Easel, fit: Fit): Effect.Effect<void> =>
  Effect.sync(() => {
    canvas.style.width = `${fit.width * fit.dot}px`;
    canvas.style.height = `${fit.height * fit.dot}px`;
    const scale = MathUtils.clamp(typeScale(host, fit.wide), DRAFT.least, DRAFT.most);
    host.style.setProperty("--k", String(scale));
    host.dataset["shape"] = shapeOf(fit.wide);
  });
