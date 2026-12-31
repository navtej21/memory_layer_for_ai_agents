import { embed } from "./embed";

console.time("first call");
const food = await embed("food");
console.timeEnd("first call");

console.time("second call");
const veg = await embed("Is vegetarian");
console.timeEnd("second call");

const pune = await embed("Lives in Pune");

console.log("length:", food.length);
console.log("first numbers:", food.slice(0, 5));

// normalize: true makes every length 1, so the dot product IS cosine similarity
const dot = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i]!, 0);

console.log("food vs vegetarian:", dot(food, veg));
console.log("food vs Pune:", dot(food, pune));
console.log("own length:", dot(food, food));


