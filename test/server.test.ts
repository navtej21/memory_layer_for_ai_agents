import { expect, test } from "bun:test";
import { createMeaningMemory } from "../src/meaning";
import { createApp } from "../src/server";

// Pretend embeddings: first number is "about food", second is "about places"
const fakeEmbed = async (text: string) =>
  /food|vegetarian/i.test(text) ? [1, 0] : /city|pune|mumbai/i.test(text) ? [0, 1] : [-1, -1];

const call = (app: ReturnType<typeof createApp>, method: string, path: string, body?: unknown) =>
  app(
    new Request("http://localhost" + path, {
      method,
      headers: body === undefined ? {} : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );

test("remembers a message, lists it, finds it and forgets it", async () => {
  const app = createApp({ memory: createMeaningMemory(fakeEmbed) });

  const added = await call(app, "POST", "/facts", { message: "Is vegetarian" });
  expect(await added.json()).toEqual({ facts: ["Is vegetarian"] });

  const listed = await call(app, "GET", "/facts");
  expect(await listed.json()).toEqual({ facts: ["Is vegetarian"] });

  const found = await call(app, "GET", "/search?q=What food do they like?");
  expect(await found.json()).toEqual({ answer: "Is vegetarian" });

  const unknown = await call(app, "GET", "/search?q=What car do they drive?");
  expect(await unknown.json()).toEqual({ answer: null });

  const removed = await call(app, "DELETE", "/facts", { fact: "Is vegetarian" });
  expect(await removed.json()).toEqual({ facts: [] });
});

test("with Claude, extracts the fact and replaces the outdated one", async () => {
  const replies = ['{"facts":["Lives in Mumbai"]}', '{"outdated":["Lives in Pune"]}'];
  const client = {
    messages: { create: async () => ({ content: [{ type: "text", text: replies.shift() }] }) },
  } as any;
  const memory = createMeaningMemory(fakeEmbed);
  await memory.save("Lives in Pune");

  const response = await call(createApp({ memory, client }), "POST", "/facts", { message: "I moved to Mumbai" });

  expect(await response.json()).toEqual({ facts: ["Lives in Mumbai"] });
});

test("refuses bad requests", async () => {
  const app = createApp({ memory: createMeaningMemory(fakeEmbed) });

  expect((await call(app, "POST", "/facts", { message: "  " })).status).toBe(400);
  expect((await call(app, "GET", "/search")).status).toBe(400);
  expect((await call(app, "GET", "/nothing")).status).toBe(404);
  // A web page on another site can send plain text without asking first
  const plain = new Request("http://localhost/facts", { method: "POST", body: '{"message":"x"}' });
  expect((await app(plain)).status).toBe(415);
  expect((await app(new Request("http://evil.example/facts"))).status).toBe(403);
});

test("reports a failed Claude call without crashing", async () => {
  const client = { messages: { create: async () => { throw new Error("no credit"); } } } as any;
  const app = createApp({ memory: createMeaningMemory(fakeEmbed), client });

  const response = await call(app, "POST", "/facts", { message: "I live in Pune" });

  expect(response.status).toBe(502);
  expect(await response.json()).toEqual({ error: "no credit" });
});
