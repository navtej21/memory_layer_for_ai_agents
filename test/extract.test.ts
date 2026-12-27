import {expect,test} from "bun:test";
import { extractFacts } from "../src/extract";

// The shape we want the model's reply to have
const factsShape = {
  type: "object",
  properties: {
    facts: { type: "array", items: { type: "string" } }, // a list of text
  },
  required: ["facts"],          // "facts" must be there
  additionalProperties: false,  // nothing else is allowed
};

test("asks the API to reply in a fixed JSON shape", async () => {
  let sent: any;

  // Fake client: remember the request, reply with no facts
  const client = {
    messages: {
      create: async (params: any) => {
        sent = params;
        return { content: [{ type: "text", text: '{"facts":[]}' }] };
      },
    },
  };

  await extractFacts("hello", client as any);

  expect(sent.output_config.format).toEqual({ type: "json_schema", schema: factsShape });
});

test("returns the facts the model found", async () => {
  const client = {
    messages: {
      create: async () => ({
        content: [{ type: "text", text: '{"facts":["Lives in Pune"]}' }],
      }),
    },
  };

  const facts = await extractFacts("I live in Pune", client as any);

  expect(facts).toEqual(["Lives in Pune"]);
});