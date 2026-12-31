import { embed } from "../src/embed";
import { createMeaningMemory } from "../src/meaning";

const memory = createMeaningMemory(embed);
await memory.save("Is vegetarian");
await memory.save("Lives in Pune");

console.log(await memory.search("What food do they like?"));
console.log(await memory.search("Do they own a car?"));