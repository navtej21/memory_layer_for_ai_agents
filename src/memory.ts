import { writeFileSync } from "fs";
import { readFileSync } from "fs";
import { existsSync } from "fs";

export function createMemory(file?: string) {
    const facts: string[] =
    file && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];

  return {
    save(fact: string) {
      facts.push(fact);
      if(file){
        writeFileSync(file,JSON.stringify(facts));
      }
    },

    search(word: string) {
      return facts.filter((fact) => fact.toLowerCase().includes(word.toLowerCase()));
    },
  };
}

export function createMeaningMemory(sentences:string[]){
  
}