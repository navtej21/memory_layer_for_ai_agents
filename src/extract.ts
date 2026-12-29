import type Anthropic from "@anthropic-ai/sdk";

const FACT_SCHEMA = {
  type: "object",
  properties: {
    facts: {
      type: "array",
      items: {
        type: "string",
      },
    },
  },
  required:["facts"],
  additionalProperties:false
};

// Only the part of the SDK client we use, so a test can pass a fake one.
 export type ModelClient = {
  messages: {
    create(
      params: Anthropic.MessageCreateParamsNonStreaming,
    ): PromiseLike<Anthropic.Message>;
  };
};

const MODEL = "claude-haiku-5-5";

const SYSTEM = `Pick out lasting facts about the user from their message.
Reply with JSON only, like {"facts": ["..."]}.`;

// 1. Send the user's message to the model
export function askModel(message: string, client: ModelClient) {
  return client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM,
    messages: [{ role: "user", content: message }],
    output_config: {
      format: {
        schema: FACT_SCHEMA,
        type: "json_schema",
      },
    },
  });
}

// 2. Find the text in the reply, skipping other blocks such as thinking
export function getText(reply: Anthropic.Message) {
  for (const block of reply.content) {
    if (block.type === "text") {
      return block.text;
    }
  }
}

// 3. Turn the JSON text into a list
export function parseFacts(text: string): string[] {
  const data = JSON.parse(text);
  return data.facts;
}

// The whole job, readable from top to bottom
export async function extractFacts(
  message: string,
  client: ModelClient,
): Promise<string[]> {
  const reply = await askModel(message, client);
  const text = getText(reply);
  if (!text) return [];
  return parseFacts(text);
}
