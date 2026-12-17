import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MemoryStore } from "../src/memory/MemoryStore.mts";
import { createMemory } from "../src/memory/MemoryTypes.mts";

const existing = process.argv[2];
const root = existing ?? mkdtempSync(join(tmpdir(),"cerberus-example-"));
console.log(root);
if (existing === undefined) {
  const store = new MemoryStore(root);
  store.add(createMemory({type:"corrective",content:"Use explicit waits for Selenium login.",
    tags:["selenium"],importance:9,confidence:1,source:"user"}));
}
for (const row of new MemoryStore(root).list("corrective")) {
  console.log(row.id, row.status, row.content);
}
