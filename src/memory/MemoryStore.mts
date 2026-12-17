import { FileManager } from "../utils/FileManager.mts";
import { categories, parseMemory } from "./MemoryTypes.mts";
import type { Memory, MemoryType } from "./MemoryTypes.mts";

const filename = "store.json";
type Store = { version: 1; groups: Record<MemoryType, Memory[]> };

function empty(): Store {
  return { version: 1, groups: {
    semantic: [], episodic: [], procedural: [], user: [], corrective: []
  }};
}

// Check every group together so an ID cannot occur in two categories.
export function parseStore(raw: unknown): Store {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) ||
      !("version" in raw) || raw.version !== 1 || !("groups" in raw) ||
      Object.keys(raw).length !== 2) throw Error("Invalid store structure or version");
  const groups = raw.groups;
  if (!groups || typeof groups !== "object" || Array.isArray(groups) ||
      Object.keys(groups).length !== categories.length) throw Error("Invalid categories");
  const result = empty();
  const ids = new Set<string>();
  for (const type of categories) {
    const rows = (groups as Record<string, unknown>)[type];
    if (!Object.hasOwn(groups,type) || !Array.isArray(rows)) throw Error("Invalid group " + type);
    for (const row of rows) {
      const record = parseMemory(row);
      if (record.type !== type) throw Error("Misplaced memory in " + type);
      if (ids.has(record.id)) throw Error("Duplicate memory ID");
      ids.add(record.id);
      result.groups[type].push(record);
    }
  }
  return result;
}

export class MemoryStore {
  private files: FileManager;
  constructor(project = process.cwd()) {
    this.files = new FileManager(project);
    this.snapshot();
  }

  private snapshot(): Store {
    return this.files.read(filename, parseStore) ?? empty();
  }

  add(input: Memory): Memory {
    const record = parseMemory(input);
    if (record.status !== "pending") throw Error("Only pending records can be added");
    this.files.update(filename, parseStore, old => {
      const store = old ?? empty();
      store.groups[record.type].push(record);
      // FileManager runs parseStore on the proposed snapshot while still locked.
      return store;
    });
    return record;
  }

  // Keep validation, duplicate checks and mutations under one file lock.
  transact<T>(change: (rows: Memory[]) => T): T {
    let result!: T;
    this.files.update(filename, parseStore, old => {
      const groups = (old ?? empty()).groups;
      const rows = categories.flatMap(key => groups[key]);
      result = change(rows);
      const next = empty();
      for (const row of rows) next.groups[row.type].push(row);
      return next;
    });
    return result;
  }

  list(type?: MemoryType): Memory[] {
    const { groups } = this.snapshot();
    if (type === undefined) return categories.flatMap(key => groups[key]);
    if (!categories.includes(type)) throw Error("Unknown category");
    return groups[type];
  }

  get(id: string): Memory | undefined {
    return this.list().find(row => row.id === id);
  }
}

