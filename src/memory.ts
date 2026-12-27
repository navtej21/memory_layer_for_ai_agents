export function createMemory() {
  const facts: string[] = [];

  return {
    save(fact: string) {
      facts.push(fact);
    },

    search(word: string) {
      return facts.filter((fact) => fact.toLowerCase().includes(word.toLowerCase()));
    },
  };
}