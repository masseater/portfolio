import { Array as Arr } from "effect";
import { CylinderGeometry } from "three";
import type { BufferGeometry } from "three";

import { HEX_HEIGHT } from "#/terrain/tile.ts";

/** @hime5 tactics-base.hex.hex-shape */
export const HEX_SHAPE = { radius: 1, sides: 6, layers: 1, wall: 0.5, half: 2 } as const;

/** @hime5 tactics-base.hex.first-vertex */
const FIRST_VERTEX = 0;

const wrapWalls = (hex: BufferGeometry): BufferGeometry => {
  const normal = hex.getAttribute("normal");
  const uv = hex.getAttribute("uv");
  for (const index of Arr.range(FIRST_VERTEX, uv.count - HEX_SHAPE.radius)) {
    if (Math.abs(normal.getY(index)) < HEX_SHAPE.wall) {
      uv.setX(index, uv.getX(index) * HEX_SHAPE.sides);
    }
  }
  uv.needsUpdate = true;
  return hex;
};

export const hexOf = (): BufferGeometry => {
  const solid = new CylinderGeometry(
    HEX_SHAPE.radius,
    HEX_SHAPE.radius,
    HEX_HEIGHT,
    HEX_SHAPE.sides,
    HEX_SHAPE.layers,
  );
  solid.rotateY(Math.PI / HEX_SHAPE.sides);
  const hex = solid.toNonIndexed();
  hex.computeVertexNormals();
  return wrapWalls(hex);
};
