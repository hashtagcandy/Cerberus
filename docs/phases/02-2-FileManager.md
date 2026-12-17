# Phase 2.2 - FileManager

[Phase 2](02-Memory.md) | [All phases](README.md)

## What changed

Creating a memory still returns an object in RAM. FileManager can now explicitly save and reopen JSON. Run node cerberus.mts help for current commands. Phase 2.3 adds [grouped records and ID checks](02-3-MemoryStore.md). A missing primary with a backup now raises an error on read.

## Follow one write

Run this example from the project root in a temporary .mts file. It creates an isolated demo directory in the operating system temp folder.

```ts
import { FileManager } from "./src/utils/FileManager.mts";
import { createMemory, parseMemory } from "./src/memory/MemoryTypes.mts";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = mkdtempSync(join(tmpdir(), "cerberus-demo-"));
const db = new FileManager(root);
const name = "example.json";
db.update(name, parseMemory, () => createMemory({
  type: "corrective", content: "Use explicit waits.", tags: ["selenium"],
  importance: 9, confidence: 1, source: "user"
}));
db.update(name, parseMemory, old => ({ ...old!, importance: 7 }));
console.log(root, new FileManager(root).read(name, parseMemory)?.importance);
console.log(db.restore(name, parseMemory).importance);
```

Expect 7 after reopening and 9 after restoration. The status stays pending. Inspect the demo folder under .cerberus/memory. Keep real client data out of examples and version control.

## Implementation walkthrough

1. The constructor resolves an existing project root. Use a trusted local directory. The file method creates .cerberus/memory and accepts only simple lowercase JSON filenames. It checks directories and rejects linked data files.
2. read returns undefined when absent. Malformed UTF-8, JSON or a rejected schema raises an error. Supply a synchronous parser that returns a defined JSON value and preserves its fields.
3. update creates an exclusive .lock file before reading. Compute the new value inside the synchronous callback so another cooperating writer cannot change it between read and write. A competing writer receives EEXIST and must retry the whole update later.
4. The manager validates the result before replacing files. It saves one prior validated snapshot as .bak on subsequent updates. Each replacement flushes a temporary file and renames it in the same directory. Readers can see the previous or new primary. The two replacements are separate operations.
5. restore explicitly replaces the primary with a validated backup. Preserve a copy of any damaged data first. The first write has no previous snapshot. A missing primary with an existing backup blocks new updates.

## Failure handling and limits

A killed process can leave a lock or a .tmp file. Stop all writers and verify ownership before manually clearing a stale lock. Check the primary and backup before discarding temporary data. Never remove a lock based on age alone. A rename cannot guarantee survival of every power failure. Locks coordinate cooperating processes only. Path checks assume other programs do not swap directories during a call. Files are plaintext.

## Verification

Run `node --test test.mts tests/memory.mts tests/files.mts tests/store.mts`. Windows denied creation of a junction in the development sandbox. That test skips on EPERM. WSL and live Claude integration remain unverified.


