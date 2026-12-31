import { expect, test } from "bun:test";
import { CASES, FACTS } from "../src/questions";

test("there are 20 questions", () => {
  expect(CASES.length).toBe(20);
});

test("every right answer is one of the facts", () => {
  for (const { expected } of CASES) {
    expect(FACTS).toContain(expected);
  }
});