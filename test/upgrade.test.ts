import { expect, test } from "bun:test";
import { rmSync } from "fs";
import { createMeaningMemory } from "../src/meaning";
import { remember } from "../src/remember";

const table: Record<string, number[]> = {
  "Is vegetarian": [1, 0],
  "What food?": [0.9, 0.1],
  "Do they own a car?": [0, 1],
};
const fakeEmbed = async (text: string) => table[text]!;

test("returns nothing when no fact is close enough", async () => {
  const memory = createMeaningMemory(fakeEmbed);
  await memory.save("Is vegetarian");
  expect(await memory.search("Do they own a car?")).toEqual([]);
});

test("still knows the facts after a restart", async () => {
  const file = "test-meaning.json";
  rmSync(file, { force: true });

  await createMeaningMemory(fakeEmbed, { file }).save("Is vegetarian");
  const restarted = createMeaningMemory(fakeEmbed, { file });

  expect(await restarted.search("What food?")).toEqual(["Is vegetarian"]);
  rmSync(file);
});

test("facts are saved by the time remember finishes", async () => {
  let saved = false;
  const slowMemory = {
    save: async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      saved = true;
    },
  };
  const client = {
    messages: { create: async () => ({ content: [{ type: "text", text: '{"facts":["Is vegetarian"]}' }] }) },
  };

  await remember("I'm vegetarian", slowMemory, client as any);
  expect(saved).toBe(true);
});