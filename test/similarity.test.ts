import { expect, test } from "bun:test";
import { similarity } from "../src/similarity";

test("same direction scores 1", () => {
  expect(similarity([1, 2], [2, 4])).toBeCloseTo(1);
});

test("unrelated directions score 0", () => {
  expect(similarity([1, 0], [0, 1])).toBeCloseTo(0);
});