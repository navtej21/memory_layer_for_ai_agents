import { existsSync, readFileSync, writeFileSync } from "fs";
import { similarity } from "./similarity";

// Turns a piece of text into a list of numbers
type Embed = (text: string) => Promise<number[]>;

type Entry = { fact: string; numbers: number[] };

export function createMeaningMemory(
  embed: Embed,
  { file, minScore = 0.29 }: { file?: string; minScore?: number } = {},
) {
  // Load old facts if there is a file
  const entries: Entry[] =
    file && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];

  return {


    all(){
      return entries.map((entry)=>entry.fact);
    },
    forget(fact: string) {
      const index = entries.findIndex((entry) => entry.fact === fact);
      if (index === -1) return; // not found: do nothing
      entries.splice(index, 1);
      if (file) writeFileSync(file, JSON.stringify(entries));
    },
    async save(fact: string) {
      entries.push({ fact, numbers: await embed(fact) });
      if (file) writeFileSync(file, JSON.stringify(entries));
    },

    async search(question: string) {
      const asked = await embed(question);

      return entries
        .map((entry) => ({ fact: entry.fact, score: similarity(asked, entry.numbers) }))
        .filter((item) => item.score >= minScore) // not close enough = "I don't know"
        .sort((a, b) => b.score - a.score)
        .slice(0, 1)
        .map((item) => item.fact);
    },
  };
}

