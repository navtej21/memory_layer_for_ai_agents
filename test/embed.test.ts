import { expect, test } from "bun:test";
import { embed } from "../src/embed";
import { createMeaningMemory } from "../src/meaning";

test("a real model finds the food fact", async () => {
  const memory = createMeaningMemory(embed);
  await memory.save("Is vegetarian");
  await memory.save("Lives in Pune");

  expect(await memory.search("What food do they like?")).toEqual(["Is vegetarian"]);
}, 120_000);