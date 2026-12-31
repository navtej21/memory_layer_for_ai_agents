import { expect, test } from "bun:test";
import { createMeaningMemory } from "../src/meaning";
import { saveAndReplace } from "../src/update";

// Pretend embeddings: we don't care about meaning in this test
const fakeEmbed = async (text: string) => [1, 0];

// A pretend model that says which old facts are out of date
function fakeClient(outdated: string[]) {
  return {
    messages: {
      create: async () => ({ content: [{ type: "text", text: JSON.stringify({ outdated }) }] }),
    },
  } as any;
}

test("a new fact replaces the one it makes outdated", async () => {
  const memory = createMeaningMemory(fakeEmbed);
  await memory.save("Lives in Pune");
  await memory.save("Is vegetarian");

  await saveAndReplace("Lives in Mumbai", memory, fakeClient(["Lives in Pune"]));

  expect(memory.all()).toEqual(["Is vegetarian", "Lives in Mumbai"]);
});

test("ignores a fact the model made up", async () => {
  const memory = createMeaningMemory(fakeEmbed);
  await memory.save("Is vegetarian");

  await saveAndReplace("Has a dog", memory, fakeClient(["Has a cat"]));

  expect(memory.all()).toEqual(["Is vegetarian", "Has a dog"]);
});

test("keeps the old fact if saving the new one fails", async () => {
  const failingEmbed = async (text: string) => {
    if (text === "Lives in Mumbai") throw new Error("embedding failed");
    return [1, 0];
  };
  const memory = createMeaningMemory(failingEmbed);
  await memory.save("Lives in Pune");

  await expect(saveAndReplace("Lives in Mumbai", memory, fakeClient(["Lives in Pune"]))).rejects.toThrow();

  expect(memory.all()).toEqual(["Lives in Pune"]);
});