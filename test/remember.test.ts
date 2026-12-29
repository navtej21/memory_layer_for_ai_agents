import { expect, test } from "bun:test";
import { createMemory } from "../src/memory";
import { remember } from "../src/remember";



test("saves the fact from a message to memory",async ()=>{

    const client = {
    messages: {
      create: async () => ({
        content: [{ type: "text", text: '{"facts":["Is vegetarian","Lives in Pune"]}' }],
      }),
    },
  };
  const memory=createMemory();
  await remember("i'm vegetarian and i just moved to pune",memory,client as any);
  expect(memory.search("pune")).toEqual(["Lives in Pune"]);
  expect(memory.search("vegetarian")).toEqual(["Is vegetarian"]);
})