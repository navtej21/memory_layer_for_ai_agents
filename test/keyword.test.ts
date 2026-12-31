import { expect, test } from "bun:test";
import { keywordSearch } from "../src/keyword";
import { createMemory } from "../src/memory";

function sampleMemory() {
  const memory = createMemory();
  memory.save("Is vegetarian");
  memory.save("Lives in Pune");
  memory.save("Has a dog named Bruno");
  return memory;
}

test("finds a fact from the important word in a question", () => {
  expect(keywordSearch(sampleMemory(), "What is the dog called?")).toEqual(["Has a dog named Bruno"]);
});

test("puts the fact that matches more words first", () => {
  expect(keywordSearch(sampleMemory(), "Do they live in Pune with a dog?")).toEqual([
    "Lives in Pune",
    "Has a dog named Bruno",
  ]);
});

test("finds nothing when no words match", () => {
  expect(keywordSearch(sampleMemory(), "What food do they like?")).toEqual([]);
});