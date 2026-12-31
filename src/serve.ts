import Anthropic from "@anthropic-ai/sdk";
import { embed } from "./embed";
import { createMeaningMemory } from "./meaning";
import { createApp } from "./server";

// --offline: no Claude calls. Each message is stored exactly as you send it
const offline = process.argv.includes("--offline");

const server = Bun.serve({
  hostname: "127.0.0.1", // this computer only: there is no login
  port: Number(process.env.PORT ?? 3000),
  idleTimeout: 120, // the first request may be downloading the embedding model
  fetch: createApp({
    memory: createMeaningMemory(embed, { file: "chat-memory.json" }),
    client: offline ? undefined : new Anthropic(),
  }),
});

console.log(`Memory API on ${server.url}${offline ? " (offline)" : ""}`);
