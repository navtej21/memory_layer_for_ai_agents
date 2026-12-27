import { expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";

import { createMemory } from "../src/memory";
import { join } from "node:path";

test("remembers facts after a restart", () => {
  // Arrange: a file in a new temporary folder
  const file = join(mkdtempSync(join(tmpdir(), "memory-")), "facts.json");
  createMemory(file).save("Asha is vegetarian");

  // Act: a second memory on the same file, as if the program restarted
  const restarted = createMemory(file);

  // Assert: the fact is still there
  expect(restarted.search("vegetarian")).toEqual(["Asha is vegetarian"]);
});