import assert from "node:assert/strict";
import { test } from "node:test";
import { contentBox, removeBackground } from "../src/lib/background.ts";

const image = () => new Uint8ClampedArray(5 * 5 * 4).fill(255);

test("removes a plain backdrop and keeps the product", () => {
  const px = image();
  px.set([0, 0, 0, 255], 12 * 4);
  assert.equal(removeBackground(px, 5, 5), true);
  assert.deepEqual(contentBox(px, 5, 5), { x: 2, y: 2, w: 1, h: 1 });
});

test("leaves busy photos alone", () => {
  const px = image();
  for (let x = 0; x < 5; x++) px.set([0, 0, 0, 255], x * 4);
  assert.equal(removeBackground(px, 5, 5), false);
});
