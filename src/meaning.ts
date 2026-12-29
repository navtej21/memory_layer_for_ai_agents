import { similarity } from "./similarity";

// Turns a piece of text into a list of numbers
type Embed = (text: string) => Promise<number[]>;

export function createMeaningMemory(embed: Embed) {
  const entries: { fact: string; numbers: number[] }[] = [];

  return {
    async save(fact: string) {
      entries.push({ fact, numbers: await embed(fact) });
    },

    async search(question: string) {
      const asked = await embed(question);

      // 1. Score every fact against the question
      const scored = entries.map((entry) => ({
        fact: entry.fact,
        score: similarity(asked, entry.numbers),
      }));

      // 2. Highest score first
      scored.sort((a, b) => b.score - a.score);

      // 3. Return the best one
      return scored.slice(0, 1).map((item) => item.fact);
    },
  };
}