import { expect, test } from "bun:test";
import { score } from "../src/score";

test("counts the questions where the top result is the expected fact", async () => {
  // A fake search that always puts "Is vegetarian" first
  const search = async (question: string) => ["Is vegetarian", "Lives in Pune"];

  const result = await score(search, [
    { question: "What food do they like?", expected: "Is vegetarian" },
    { question: "Which city are they in?", expected: "Lives in Pune" },
  ]);

  expect(result).toEqual({ correct: 1, total: 2, missed: ["Which city are they in?"] });
});

test("an unanswerable question is correct only when nothing comes back", async () => {
  const cases = [
    { question: "What car do they drive?", expected: null },
    { question: "What is their salary?", expected: null },
  ];
  const search = (question: string) =>
    question.includes("salary") ? ["Works as a nurse"] : [];

  const result = await score(search, cases);

  expect(result.correct).toBe(1);
  expect(result.missed).toEqual(["What is their salary?"]);
});
