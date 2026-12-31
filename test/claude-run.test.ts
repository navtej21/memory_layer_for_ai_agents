import { expect, test } from "bun:test";
import { runSteps, STEPS } from "../src/claude-run";
import { createMeaningMemory } from "../src/meaning";

const fakeEmbed = async (text: string) => [1, 0];

// A pretend Claude that gives the replies in order
function fakeClient(replies: object[]) {
  return {
    messages: {
      create: async () => ({ content: [{ type: "text", text: JSON.stringify(replies.shift()) }] }),
    },
  } as any;
}

test("marks a step passed or failed by looking at the memory", async () => {
  const steps = [
    { message: "I live in Pune", check: (facts: string[]) => facts.length === 1 },
    { message: "hi", check: (facts: string[]) => facts.length === 0 },
  ];
  const client = fakeClient([{ facts: ["Lives in Pune"] }, { facts: [] }]);

  const results = await runSteps(steps, createMeaningMemory(fakeEmbed), client, () => {});

  expect(results).toEqual({ passed: 1, total: 2 });
});

test("the move-city step fails if the old city is still stored", () => {
  const move = STEPS.find((step) => step.message.includes("Mumbai"))!;

  const kept = ["Is vegetarian", "Has a dog named Bruno"];
  expect(move.check([...kept, "Lives in Pune", "Lives in Mumbai"], [])).toBe(false);
  expect(move.check([...kept, "Lives in Mumbai"], [])).toBe(true);
});
