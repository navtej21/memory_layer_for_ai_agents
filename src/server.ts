import { type ModelClient } from "./extract";
import { type createMeaningMemory } from "./meaning";
import { remember } from "./remember";
import { saveAndReplace } from "./update";

type Options = {
  memory: ReturnType<typeof createMeaningMemory>;
  client?: ModelClient; // no client = offline: the message is stored as typed
};

const fail = (status: number, error: string) => Response.json({ error }, { status });

// Reads one text field from a JSON body, or "" if it is not there
async function field(request: Request, name: string): Promise<string> {
  const body: any = await request.json().catch(() => null);
  return typeof body?.[name] === "string" ? body[name].trim() : "";
}

export function createApp({ memory, client }: Options) {
  // Changes run one at a time, so two requests can't update memory over each other
  let queue: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(job: () => T | Promise<T>): Promise<T> => {
    const result = queue.then(job);
    queue = result.catch(() => {});
    return result;
  };

  const learn = (message: string) =>
    client
      ? remember(message, { save: (fact) => saveAndReplace(fact, memory, client) }, client)
      : memory.save(message);

  return async function handle(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const route = `${request.method} ${url.pathname}`;

    // Only answer to local names, so another website can't reach this through DNS tricks
    if (!["localhost", "127.0.0.1"].includes(url.hostname)) return fail(403, "local requests only");

    if (request.method !== "GET" && !request.headers.get("content-type")?.startsWith("application/json"))
      return fail(415, "send JSON with content-type: application/json");

    try {
      if (route === "GET /facts") return Response.json({ facts: memory.all() });

      if (route === "GET /search") {
        const question = url.searchParams.get("q")?.trim();
        if (!question) return fail(400, "add ?q=your question");
        const [answer = null] = await memory.search(question);
        return Response.json({ answer });
      }

      if (route === "POST /facts") {
        const message = await field(request, "message");
        if (!message) return fail(400, 'send {"message": "..."}');
        await inTurn(() => learn(message));
        return Response.json({ facts: memory.all() });
      }

      if (route === "DELETE /facts") {
        const fact = await field(request, "fact");
        if (!fact) return fail(400, 'send {"fact": "..."}');
        await inTurn(() => memory.forget(fact));
        return Response.json({ facts: memory.all() });
      }

      return fail(404, "no such endpoint");
    } catch (error) {
      return fail(502, error instanceof Error ? error.message : String(error));
    }
  };
}
