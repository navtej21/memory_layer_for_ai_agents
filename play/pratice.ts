import { similarity } from "../src/similarity";

const facts: Record<string, number[]> = {
  "Is vegetarian": [1, 0, 0],
  "Is allergic to nuts": [0.8, 0.2, 0],
  "Lives in Pune": [0, 1, 0],
  "Has a dog": [0, 0, 1],
};

const questions: Record<string, number[]> = {
  "What food?": [1, 0, 0],
  "Which city?": [0, 1, 0],
  "Any pet?": [0, 0, 1],
  "Walk the dog where?": [0, 0.6, 0.8],
  "Favourite film?": [0.3, 0.3, 0.3],
};
