# Phase 2 - Memory

**Phase 2 local components implemented. Read [FileManager](02-2-FileManager.md) and [MemoryStore](02-3-MemoryStore.md). See [approval](02-4-MemoryManager.md).**

## Purpose

Define one record format for five kinds of memory. Semantic records hold facts, episodic records describe events, procedural records capture repeatable steps, user records hold preferences and corrective records capture mistakes to avoid.

## How it works

Read `src/memory/MemoryTypes.mts` alongside `tests/memory.mts`. `MemoryInput` describes caller data. `createMemory` adds metadata and returns a pending record in RAM. `parseMemory` validates runtime data and returns a copy. It checks structure only. A valid record does not prove approval.

## How to verify

Run `node --test tests/memory.mts`. Change the example importance to 11 in a temporary copy and expect rejection. Restarting Node discards the example.

## Try it from the project root

```bash
node --input-type=module -e "import {createMemory} from './src/memory/MemoryTypes.mts'; console.log(createMemory({type:'corrective',content:'Use explicit waits.',tags:['selenium'],importance:9,confidence:1,source:'user'}))"
```

## Version 1 fields

| Field | Rule |
| --- | --- |
| version and id | Version 1. Generated IDs use mem- followed by a UUID. |
| type, content and tags | One of the five categories, nonblank text and an array of nonblank strings. An empty array is valid. |
| importance and confidence | Integer 1 through 10 for priority. Number 0 through 1 for confidence. Neither grants approval. |
| source | user or claude |
| createdAt | UTC timestamp from toISOString() |
| accessCount and lastAccessed | Start at zero and null. Positive counts require a timestamp at or after creation. |
| status | pending for new proposals, active for approved use, archived for retired notes |

## Build sequence

1. 2.2 complete. FileManager provides local JSON reads, updates and explicit backup restoration.
2. 2.3 complete. MemoryStore validates records on read and rejects duplicate IDs.
3. 2.4 MemoryManager handles approval, edits and deletion.
4. 2.5 and 2.6 implement basic keyword search and duplicate checks.
5. 2.7 and 2.8 rank matches and cap context size.
6. 2.9 and 2.10 provide optional Claude hooks and integration tests. Live Claude remains unverified.

Keep credentials, client data and raw transcripts out of records. The validator cannot detect sensitive text.

[Back to guide](README.md)



