import { setWipe } from "#/screen/index.ts";
import type { Board, Screen } from "#/screen/index.ts";

/** @hime5 tactics-base.opening.wipe */
const WIPE = { hold: 0.35, open: 0.8, until: 1.15, accent: "#e0b84a", kind: 0 } as const;

/** @hime5 tactics-base.opening.land */
const LAND = { from: 0.55, over: 0.7, height: 5 } as const;

/** @hime5 tactics-base.opening.centre-divisor */
const CENTRE_DIVISOR = 2;

/** @hime5 tactics-base.opening.square */
const SQUARE = 2;

/** @hime5 tactics-base.opening.full-progress */
const FULL_PROGRESS = 1;

/** @hime5 tactics-base.opening.no-delay */
const NO_DELAY = 0;

/** @hime5 tactics-base.opening.open-for */
export const OPEN_FOR = LAND.from + LAND.over;

export const drawOpening = (screen: Screen, board: Board, age: number): boolean => {
  if (age >= WIPE.until) {
    return false;
  }
  screen.overlay.acc.value.set(WIPE.accent);
  setWipe(screen.overlay, board, {
    progress: FULL_PROGRESS - Math.max(NO_DELAY, age - WIPE.hold) / WIPE.open,
    inverted: true,
    x: board.width / CENTRE_DIVISOR,
    y: board.height / CENTRE_DIVISOR,
    kind: WIPE.kind,
  });
  return true;
};

export const descentAt = (age: number): number =>
  LAND.height * (FULL_PROGRESS - Math.min(FULL_PROGRESS, (age - LAND.from) / LAND.over)) ** SQUARE;
