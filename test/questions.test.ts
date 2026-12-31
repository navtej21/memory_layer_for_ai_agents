import { expect, test } from "bun:test";
import { CASES, FACTS } from "../src/questions";

test("there are 30 questions, 10 of them unanswerable", () => {
  expect(CASES.length).toBe(30);
  expect(CASES.filter((c) => c.expected === null).length).toBe(10);
});

test("every right answer is one of the facts, or nothing", () => {
  for (const { expected } of CASES) {
    if (expected !== null) expect(FACTS).toContain(expected);
  }
});

test("there are look-alike facts to confuse the search", () => {
  expect(FACTS.length).toBe(16);
});
