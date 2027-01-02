import { Array as Arr, pipe } from "effect";
import { MathUtils, Vector3 } from "three";

/** @hime5 tactics-base.hex.cell */
export type Cell = Readonly<{ column: number; row: number }>;

/** @hime5 tactics-base.hex.root */
const ROOT = 3;

/** @hime5 tactics-base.hex.step */
const STEP = { column: 1.5, row: Math.sqrt(ROOT) } as const;

/** @hime5 tactics-base.hex.ground */
const GROUND = 0;

/** @hime5 tactics-base.hex.half-row */
const HALF_ROW = 0.5;

/** @hime5 tactics-base.hex.parity-modulus */
const PARITY_MODULUS = 2;

/** @hime5 tactics-base.hex.neighbour-step */
const NEIGHBOUR_STEP = 1;

/** @hime5 tactics-base.hex.nudge */
const NUDGE = { column: 1e-6, row: 2e-6 } as const;

/** @hime5 tactics-base.hex.sides */
const SIDES = [-NEIGHBOUR_STEP, NEIGHBOUR_STEP] as const;

/** @hime5 tactics-base.hex.origin */
export const ORIGIN: Cell = { column: 0, row: 0 };

export const cellKey = ({ column, row }: Cell): string => `${column},${row}`;

const parity = (column: number): number => MathUtils.euclideanModulo(column, PARITY_MODULUS);

export const spotOf = ({ column, row }: Cell): Vector3 =>
  new Vector3(STEP.column * column, GROUND, STEP.row * (row + HALF_ROW * parity(column)));

export const ringOf = ({ column, row }: Cell): readonly Cell[] => [
  { column, row: row - NEIGHBOUR_STEP },
  { column, row: row + NEIGHBOUR_STEP },
  ...pipe(
    SIDES,
    Arr.flatMap((side) => [
      { column: column + side, row: row - NEIGHBOUR_STEP + parity(column) },
      { column: column + side, row: row + parity(column) },
    ]),
  ),
];

/** @hime5 tactics-base.hex.axial */
export type Axial = Readonly<{ slant: number; rise: number }>;

export const axialOf = ({ column, row }: Cell): Axial => ({
  slant: column,
  rise: row - (column - parity(column)) / PARITY_MODULUS,
});

export const cellAt = ({ slant, rise }: Axial): Cell => ({
  column: slant,
  row: rise + (slant - parity(slant)) / PARITY_MODULUS,
});

const rounded = ({ slant, rise }: Axial): Axial => {
  const fall = -slant - rise;
  const whole = { slant: Math.round(slant), rise: Math.round(rise), fall: Math.round(fall) };
  const off = {
    slant: Math.abs(whole.slant - slant),
    rise: Math.abs(whole.rise - rise),
    fall: Math.abs(whole.fall - fall),
  };
  if (off.slant > off.fall && off.slant > off.rise) {
    return { slant: -whole.fall - whole.rise, rise: whole.rise };
  }
  if (off.fall > off.rise) {
    return { slant: whole.slant, rise: whole.rise };
  }
  return { slant: whole.slant, rise: -whole.slant - whole.fall };
};

export const stepsBetween = (from: Cell, to: Cell): number => {
  const start = axialOf(from);
  const end = axialOf(to);
  return Math.max(
    Math.abs(start.slant - end.slant),
    Math.abs(start.rise - end.rise),
    Math.abs(start.slant + start.rise - end.slant - end.rise),
  );
};

export const pathBetween = (from: Cell, to: Cell): readonly Cell[] => {
  const start = axialOf(from);
  const end = axialOf(to);
  const steps = stepsBetween(from, to);
  return pipe(
    Arr.range(NEIGHBOUR_STEP, Math.max(steps - NEIGHBOUR_STEP, NEIGHBOUR_STEP)),
    Arr.filter((step) => step < steps),
    Arr.map((step) =>
      cellAt(
        rounded({
          slant: MathUtils.lerp(start.slant, end.slant, step / steps) + NUDGE.column,
          rise: MathUtils.lerp(start.rise, end.rise, step / steps) + NUDGE.row,
        }),
      ),
    ),
  );
};
