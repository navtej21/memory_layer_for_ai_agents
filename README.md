# Memory layer for AI agents

Remembers facts about a user across conversations. It pulls facts out of a message, finds them again by meaning, and replaces the ones that are out of date.

## How it works

1. **Extract** (`src/extract.ts`): Claude returns the lasting facts in a message as JSON.
2. **Update** (`src/update.ts`): Claude says which stored facts the new one replaces.
3. **Store** (`src/meaning.ts`): each fact is saved with its embedding in a JSON file.
4. **Search**: the closest fact is returned. Below a score of 0.29, the answer is "I don't know".

Embeddings come from `all-MiniLM-L6-v2`, run locally. The first run downloads the model.

## Run it

```sh
bun install
bun test ./test
bun run src/chat.ts --offline   # no Claude calls; stores your sentences as typed
bun run src/chat.ts             # uses Claude; needs ANTHROPIC_API_KEY in .env
bun run src/compare.ts          # keyword search vs meaning search
```

## Results

20 questions about 10 facts, counting only the top result.

| Search | Correct |
|---|---|
| Keyword | 11 / 20 |
| Meaning | 20 / 20 |

This set is small and easy.

## Limitations

- Fact extraction and updating are tested only with fake model replies, not yet measured with Claude.
- The 0.29 cutoff was chosen using the same questions that are scored.
- One user only, and facts are stored as plain text.
- Every search compares against every fact.
- A wrong "outdated" judgement deletes a real fact for good.
