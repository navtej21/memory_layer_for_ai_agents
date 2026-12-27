import { expect, test } from "bun:test";
import { createMemory } from "../src/memory";

test("finds a saved fact by a keyword", () => {
  // Arrange: an empty memory with two facts in it
  const memory = createMemory();
  memory.save("Asha is vegetarian");
  memory.save("Asha lives in Pune");

  // Act: search with one word, in a different case
  const found = memory.search("Vegetarian");

  // Assert: only the matching fact comes back
  expect(found).toEqual(["Asha is vegetarian"]);
});