# Phase 2.3 - MemoryStore

[All phases](README.md) | [Phase 2](02-Memory.md) | [FileManager](02-2-FileManager.md)

## Purpose

A single project file, .cerberus/memory/store.json, contains a version number and five arrays under groups. The keys are semantic, episodic, procedural, user and corrective. One lock covers all groups, so two writers cannot independently accept the same ID in different groups. The tradeoff is that each update reads and rewrites the entire store. This design suits small local projects.

## Try a restart

From the extracted project root, run the following example using Node 22.21.0.

    node examples/store.mts

The example creates a fresh temporary project, saves a pending Selenium correction, and prints the directory and ID. It reopens the store and prints the saved text. To read it again from another process, pass that same directory as a quoted argument.

    node examples/store.mts "PATH_PRINTED_BY_FIRST_RUN"

The second command only lists existing corrective records. Use the sample directory. Temporary examples are left for inspection.

## Follow the code

1. createMemory creates a pending object in RAM. MemoryStore opens an existing project directory. A missing store with no backup starts empty. The first successful add creates the JSON file.
2. add validates the record and accepts pending status only. FileManager acquires a lock and loads the latest snapshot. The callback appends the record to its group.
3. parseStore checks the version, exact groups, record fields and matching category. A Set tracks IDs across groups. A duplicate cancels the update before the backup or primary changes. Identical text with different IDs is still allowed.
4. list() returns all rows in category order. list("corrective") filters by category. get(id) returns a detached record or undefined. These are inspection methods and include pending records. They do not update access counters or feed context to Claude.

## Validation and recovery

Both node cerberus.mts init and node cerberus.mts check open the store. They reject broken JSON and invalid snapshots. Starting Claude directly does not run these checks. If the primary is missing but a backup exists, reads fail so records are not silently forgotten.

Stop writers and preserve both files before restoring. The .bak snapshot holds only the previous successful state after at least two writes. In a TypeScript script at the project root, explicitly restore it only after reviewing the loss of newer edits.

```ts
import { FileManager } from "./src/utils/FileManager.mts";
import { parseStore } from "./src/memory/MemoryStore.mts";
new FileManager().restore("store.json", parseStore);
```

Run node cerberus.mts check again. Without a valid backup, recover from a separate trusted copy. Files are plaintext. Keep project memory out of commits and exclude confidential data.

## Verification and next step

Run node --test tests/store.mts. Tests use temporary projects and cover a fresh process, duplicate IDs, detached results, invalid schemas, CLI failures and restoration. Phase 2.4 manages approval, edits and deletion. See 2.9 for optional retrieval hooks.

