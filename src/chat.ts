import Anthropic from "@anthropic-ai/sdk";
import { embed } from "./embed";
import { createMeaningMemory } from "./meaning";
import { remember } from "./remember";
import { saveAndReplace } from "./update";

// --offline: no Claude calls. Each sentence is stored exactly as you typed it
const offline = process.argv.includes("--offline");
const client = offline ? undefined : new Anthropic();
const memory = createMeaningMemory(embed, { file: "chat-memory.json" });

// A line ending in "?" is a question. Anything else is something to remember
async function reply(line: string) {
  if (line === "/list") return memory.all().join("\n") || "(nothing yet)";

  if (line.endsWith("?")) {
    const [fact] = await memory.search(line);
    return fact ?? "I don't know.";
  }

  if (!client) {
    await memory.save(line);
  } else {
    // message -> facts -> each one replaces whatever it makes outdated
    await remember(line, { save: (fact) => saveAndReplace(fact, memory, client) }, client);
  }
  return `Memory now:\n${memory.all().join("\n") || "(nothing yet)"}`;
}

console.log(`Tell me things, or ask a question ending in "?". /list shows memory, /exit quits.`);
process.stdout.write("> ");

for await (const input of console) {
  const line = input.trim();
  if (line === "/exit") break;
  if (line) {
    try {
      console.log(await reply(line));
    } catch (error) {
      console.log("Error:", error instanceof Error ? error.message : error);
    }
  }
  process.stdout.write("> ");
}
