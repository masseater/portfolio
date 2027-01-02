import { Array as Arr, Option, pipe } from "effect";
import { Color, Euler, Group, MathUtils, Matrix4, Quaternion, Vector3 } from "three";

import { hash } from "#/hex-grid/index.ts";
import { crowdOf, geometryOf, solidOf } from "#/solid/index.ts";
import type { Paints } from "#/solid/index.ts";
import { CITY, GROUND, heightOf } from "#/terrain/index.ts";

import props from "./props.json";

/** @hime5 tactics-base.traffic.traffic */
export type Traffic = Readonly<{ group: Group; drive: (time: number) => void }>;

/** @hime5 tactics-base.traffic.lane */
type Lane = Readonly<{
  east: number;
  south: number;
  along: Readonly<{ x: number; depth: number }>;
  from: number;
  to: number;
}>;

/** @hime5 tactics-base.traffic.car */
type Car = Readonly<{ lane: Lane; start: number; speed: number }>;

/** @hime5 tactics-base.traffic.root */
const ROOT = 3;

/** @hime5 tactics-base.traffic.slant-divisor */
const SLANT_DIVISOR = 2;

/** @hime5 tactics-base.traffic.slant */
const SLANT = { x: Math.sqrt(ROOT) / SLANT_DIVISOR, depth: 0.5 } as const;

/** @hime5 tactics-base.traffic.straight */
const STRAIGHT = { x: 0, depth: 1 } as const;

/** @hime5 tactics-base.traffic.avenue */
const AVENUE = { offset: 18, from: -22, to: 60 } as const;

/** @hime5 tactics-base.traffic.highway */
const HIGHWAY = { rise: 10, from: -60, to: 60 } as const;

/** @hime5 tactics-base.traffic.lanes */
const LANES: readonly Lane[] = [
  { east: -AVENUE.offset, south: 0, along: STRAIGHT, from: AVENUE.from, to: AVENUE.to },
  { east: AVENUE.offset, south: 0, along: STRAIGHT, from: AVENUE.from, to: AVENUE.to },
  {
    east: 0,
    south: -Math.sqrt(ROOT) * HIGHWAY.rise,
    along: SLANT,
    from: HIGHWAY.from,
    to: HIGHWAY.to,
  },
  {
    east: 0,
    south: Math.sqrt(ROOT) * HIGHWAY.rise,
    along: SLANT,
    from: HIGHWAY.from,
    to: HIGHWAY.to,
  },
];

/** @hime5 tactics-base.traffic.fleet */
const FLEET = {
  perLane: 6,
  spread: 120,
  half: 0.5,
  start: { rows: 7, lift: 1 },
  pace: { base: 2.2, spread: 2.2, lanes: 3 },
  way: { lift: 9, floor: 0.5 },
  keep: 0.24,
  shades: ["#d8d4c6", "#4f7fd6", "#cf5545", "#e6b93a", "#5a5d68", "#3aa79e"],
} as const;

/** @hime5 tactics-base.traffic.train */
const TRAIN = {
  height: 1.45,
  pace: 7,
  loop: 190,
  half: 95,
  seen: 76,
} as const;

/** @hime5 tactics-base.traffic.first-car */
const FIRST_CAR = 0;

/** @hime5 tactics-base.traffic.start-time */
const START_TIME = 0;

/** @hime5 tactics-base.traffic.level */
const LEVEL = 0;

/** @hime5 tactics-base.traffic.last-offset */
const LAST_OFFSET = 1;

/** @hime5 tactics-base.traffic.forward */
const FORWARD = 1;

const wayOf = (lane: number, index: number): number => {
  if (hash(lane, index + FLEET.way.lift) > FLEET.way.floor) {
    return FORWARD;
  }
  return -FORWARD;
};

const fleetOf = (lane: Lane, laneIndex: number): readonly Car[] =>
  pipe(
    Arr.range(FIRST_CAR, FLEET.perLane - LAST_OFFSET),
    Arr.map((index) => ({
      lane,
      start:
        (hash(laneIndex, index * FLEET.start.rows + FLEET.start.lift) - FLEET.half) * FLEET.spread,
      speed:
        (FLEET.pace.base + hash(laneIndex * FLEET.pace.lanes, index) * FLEET.pace.spread) *
        wayOf(laneIndex, index),
    })),
  );

/** @hime5 tactics-base.traffic.cars */
const CARS = pipe(LANES, Arr.flatMap(fleetOf));

const placeOf = ({ lane, start, speed }: Car, time: number): Matrix4 => {
  const span = lane.to - lane.from;
  const along = MathUtils.euclideanModulo(start + speed * time - lane.from, span) + lane.from;
  const way = Math.sign(speed);
  const at = new Vector3(
    lane.east + lane.along.x * along - lane.along.depth * FLEET.keep * way,
    heightOf(GROUND),
    lane.south + lane.along.depth * along + lane.along.x * FLEET.keep * way,
  );
  const heading = Math.atan2(-lane.along.depth * way, lane.along.x * way);
  const turn = new Quaternion().setFromEuler(new Euler(LEVEL, heading, LEVEL));
  return new Matrix4().compose(at, turn, new Vector3(FORWARD, FORWARD, FORWARD));
};

const shadeOf = (index: number): Color =>
  new Color(Option.getOrElse(Arr.get(FLEET.shades, index % FLEET.shades.length), () => "#ffffff"));

const trainOf = (paints: Paints): Group => {
  const train = new Group();
  const glow = solidOf(props.trainGlow, paints.window);
  glow.castShadow = false;
  train.add(solidOf(props.trainBody, paints.toon), glow);
  train.rotation.y = -Math.atan2(SLANT.depth, SLANT.x);
  return train;
};

const railAt = (along: number): Vector3 =>
  new Vector3(
    SLANT.x * along,
    heightOf(GROUND) + TRAIN.height,
    Math.sqrt(ROOT) * CITY.rail + SLANT.depth * along,
  );

export const createTraffic = (paints: Paints): Traffic => {
  const members = pipe(
    CARS,
    Arr.map((car, index) => ({ matrix: placeOf(car, START_TIME), tint: shadeOf(index) })),
  );
  const bodies = crowdOf({ geometry: geometryOf(props.carBody), material: paints.toon, members });
  const lamps = crowdOf({ geometry: geometryOf(props.carLamp), material: paints.glow, members });
  bodies.castShadow = true;
  const train = trainOf(paints);
  const group = new Group();
  group.add(bodies, lamps, train, solidOf(props.infra, paints.toon));
  return {
    group,
    drive: (time): void => {
      for (const [index, car] of CARS.entries()) {
        const matrix = placeOf(car, time);
        bodies.setMatrixAt(index, matrix);
        lamps.setMatrixAt(index, matrix);
      }
      bodies.instanceMatrix.needsUpdate = true;
      lamps.instanceMatrix.needsUpdate = true;
      const along = ((time * TRAIN.pace) % TRAIN.loop) - TRAIN.half;
      train.visible = Math.abs(along) < TRAIN.seen;
      train.position.copy(railAt(along));
    },
  };
};
