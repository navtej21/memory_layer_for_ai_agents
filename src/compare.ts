import { embed } from "./embed";
import { keywordSearch } from "./keyword";
import { createMeaningMemory } from "./meaning";
import { createMemory } from "./memory";
import { CASES, FACTS } from "./questions";
import { score } from "./score";

// 1. Put the same facts into both memories
const keyword = createMemory();
const meaning = createMeaningMemory(embed);
for (const fact of FACTS) {
  keyword.save(fact);
  await meaning.save(fact);
}

// 2. Give both the same exam
const byKeyword = await score((question) => keywordSearch(keyword, question), CASES);
const byMeaning = await score((question) => meaning.search(question), CASES);

// 3. Show the results
console.log("Keyword:", byKeyword.correct, "of", byKeyword.total);
console.log("Meaning:", byMeaning.correct, "of", byMeaning.total);
console.log("Meaning missed:", byMeaning.missed);