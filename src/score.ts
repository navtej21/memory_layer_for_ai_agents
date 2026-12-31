export type Case = { question: string; expected: string | null }; // null = should say "I don't know"

type Search = (question: string) => string[] | Promise<string[]>;

export async function score(search: Search, cases: Case[]) {
  let correct = 0;
  const missed: string[] = [];

  for (const { question, expected } of cases) {
    const [top] = await search(question);
    if ((top ?? null) === expected) correct++;
    else missed.push(question);
  }

  return { correct, total: cases.length, missed };
}