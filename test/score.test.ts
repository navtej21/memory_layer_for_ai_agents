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