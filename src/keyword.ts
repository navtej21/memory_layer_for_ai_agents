// Common words that tell us nothing
const SKIP = ["a", "the", "is", "are", "do", "does", "they", "their", "in", "with", "what", "which", "where"];

type Memory = { search(word: string): string[] };

export function keywordSearch(memory: Memory, question: string): string[] {
  // 1. Split the question into lowercase words
  const words = question.toLowerCase().match(/[a-z]+/g) ?? [];

  // 2. Count how many words each fact matches
  const hits = new Map<string, number>();
  for (const word of words) {
    if (SKIP.includes(word)) continue;
    for (const fact of memory.search(word)) {
      hits.set(fact, (hits.get(fact) ?? 0) + 1);
    }
  }

  // 3. Most matches first
  return [...hits].sort((a, b) => b[1] - a[1]).map(([fact]) => fact);
}