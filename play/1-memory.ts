import { createMemory } from "../src/memory";

const memory = createMemory("play-facts.json");
console.log("Before:", memory.search(""));

memory.save("Likes tea");
console.log("After:", memory.search(""));