import { expect, test } from "bun:test";
import { createMeaningMemory } from "../src/meaning";

// Pretend embeddings: first number is "about food", second is "about places"
const table: Record<string, number[]> = {
  "Is vegetarian": [1, 0],
  "Lives in Pune": [0, 1],
  "What food do they like?": [0.9, 0.1],
  "Which city are they in?": [0.1, 0.9],
};
const fakeEmbed = async (text: string) => table[text]!;

test("finds the fact closest in meaning", async () => {
  const memory = createMeaningMemory(fakeEmbed);
  await memory.save("Is vegetarian");
  await memory.save("Lives in Pune");

  expect(await memory.search("What food do they like?")).toEqual(["Is vegetarian"]);
  expect(await memory.search("Which city are they in?")).toEqual(["Lives in Pune"]);
});