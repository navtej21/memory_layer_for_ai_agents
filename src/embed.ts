import { pipeline } from "@huggingface/transformers";

const loadModel = () =>
  pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });

// Load the model once, the first time it's needed
let model: ReturnType<typeof loadModel> | undefined;

export async function embed(text: string): Promise<number[]> {
  model ??= loadModel();
  const run = await model;
  const output = await run(text, { pooling: "mean", normalize: true });
  return Array.from(output.data as Float32Array);
}