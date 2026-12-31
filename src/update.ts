import { getText, type ModelClient } from "./extract";

const SCHEMA = {
  type: "object",
  properties: { outdated: { type: "array", items: { type: "string" } } },
  required: ["outdated"],
  additionalProperties: false,
};

const SYSTEM = `You keep a user's memory up to date.
Given the old facts and one new fact, list the old facts that are no longer true
or that say the same thing as the new one. Copy them exactly. If none, return an empty list.`;

// 1. Ask the model which old facts the new one replaces
async function findOutdated(newFact: string, oldFacts: string[], client: ModelClient): Promise<string[]> {
  if (oldFacts.length === 0) return [];

  const reply = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 16000,
    system: SYSTEM,
    messages: [{ role: "user", content: JSON.stringify({ oldFacts, newFact }) }],
    output_config: { format: { type: "json_schema", schema: SCHEMA } },
  });

  const text = getText(reply);
  return text ? JSON.parse(text).outdated : [];
}

type Memory = {
  all(): string[];
  forget(fact: string): void;
  save(fact: string): Promise<void>;
};

// 2. Save the new fact first, then remove what it replaces
export async function saveAndReplace(fact: string, memory: Memory, client: ModelClient) {
  const oldFacts = memory.all();
  const outdated = await findOutdated(fact, oldFacts, client);

  await memory.save(fact); // if this fails, nothing is deleted

  for (const old of outdated) {
    if (oldFacts.includes(old)) memory.forget(old); // ignore made-up facts
  }
}
