// Runs real messages through Claude and checks what ends up in memory.
// This costs money (well under a cent). Run: bun run src/claude-run.ts
import Anthropic from "@anthropic-ai/sdk";
import { embed } from "./embed";
import { type ModelClient } from "./extract";
import { createMeaningMemory } from "./meaning";
import { remember } from "./remember";
import { saveAndReplace } from "./update";

type Step = {
  message: string;
  check: (facts: string[], before: string[]) => boolean;
};

const has = (facts: string[], pattern: RegExp) => facts.some((fact) => pattern.test(fact));
const unchanged = (facts: string[], before: string[]) => JSON.stringify(facts) === JSON.stringify(before);

export const STEPS: Step[] = [
  { message: "Hi, how are you today?", check: unchanged },
  { message: "I live in Pune and I am vegetarian.", check: (f) => has(f, /pune/i) && has(f, /vegetarian/i) },
  { message: "My dog Bruno is three years old.", check: (f) => has(f, /bruno/i) },
  { message: "What time is it in London?", check: unchanged },
  { message: "I am vegetarian, by the way.", check: (f) => f.filter((x) => /vegetarian/i.test(x)).length === 1 },
  {
    message: "I moved to Mumbai last week.",
    // Mumbai is there, Pune is no longer "where they live", and the rest survived
    check: (f) => has(f, /mumbai/i) && !has(f, /lives in pune/i) && has(f, /vegetarian/i) && has(f, /bruno/i),
  },
  { message: "I started eating chicken again.", check: (f) => has(f, /chicken|meat/i) && !has(f, /is vegetarian|^vegetarian/i) },
];

export async function runSteps(
  steps: Step[],
  memory: ReturnType<typeof createMeaningMemory>,
  client: ModelClient,
  log: (line: string) => void = console.log,
) {
  let passed = 0;
  for (const { message, check } of steps) {
    const before = memory.all();
    await remember(message, { save: (fact) => saveAndReplace(fact, memory, client) }, client);
    const facts = memory.all();
    const ok = check(facts, before);
    if (ok) passed++;
    log(`${ok ? "PASS" : "FAIL"}  ${message}\n      memory: ${JSON.stringify(facts)}`);
  }
  return { passed, total: steps.length };
}

if (import.meta.main) {
  try {
    // No file: every run starts with an empty memory
    const { passed, total } = await runSteps(STEPS, createMeaningMemory(embed), new Anthropic());
    console.log(`\n${passed} of ${total} steps passed. The checks match words, so read the memory lines too.`);
  } catch (error) {
    console.error("Error:", error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
