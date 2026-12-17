import { randomUUID } from "node:crypto";

export const categories = ["semantic","episodic","procedural","user","corrective"] as const;
export type MemoryType = typeof categories[number];
export type MemoryInput = {
  type: MemoryType;
  content: string;
  tags: string[];
  importance: number;
  confidence: number;
  source: "user" | "claude";
};
export type Memory = MemoryInput & {
  version: 1;
  id: string;
  createdAt: string;
  lastAccessed: string | null;
  accessCount: number;
  status: "pending" | "active" | "archived";
};

function timestamp(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString() === value;
}
function validText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

// Check untrusted JSON before it reaches future storage and retrieval code.
export function parseMemory(value: unknown): Memory {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Expected a record");
  const m = value as Record<string, unknown>;
  const fields = ["type","content","tags","importance","confidence","source","version",
    "id","createdAt","lastAccessed","accessCount","status"];
  if (Object.keys(m).length !== fields.length || !fields.every(k => Object.hasOwn(m,k)))
    throw Error("Unexpected or missing fields");
  if (m.version !== 1 || typeof m.id !== "string" || !/^mem-[a-z0-9-]+$/i.test(m.id))
    throw Error("Invalid version or ID");
  if (!categories.some(t => t === m.type) || !validText(m.content)) throw Error("Invalid type or content");
  if (!Array.isArray(m.tags) || !Array.from(m.tags).every(validText)) throw Error("Invalid tags");
  if (typeof m.importance !== "number" || !Number.isInteger(m.importance) || m.importance < 1 || m.importance > 10)
    throw Error("Invalid importance");
  if (typeof m.confidence !== "number" || !Number.isFinite(m.confidence) || m.confidence < 0 || m.confidence > 1)
    throw Error("Invalid confidence");
  if (m.source !== "user" && m.source !== "claude") throw Error("Invalid source");
  if (!["pending","active","archived"].some(s => s === m.status)) throw Error("Invalid status");
  if (!timestamp(m.createdAt) || typeof m.accessCount !== "number" ||
      !Number.isSafeInteger(m.accessCount) || m.accessCount < 0) throw Error("Invalid creation or count");
  if (m.accessCount === 0 ? m.lastAccessed !== null :
      !timestamp(m.lastAccessed) || Date.parse(m.lastAccessed) < Date.parse(m.createdAt))
    throw Error("Invalid access history");
  return structuredClone(value) as Memory;
}

export function createMemory(input: MemoryInput): Memory {
  return parseMemory({ ...input, version: 1, id: "mem-" + randomUUID(),
    createdAt: new Date().toISOString(), lastAccessed: null, accessCount: 0, status: "pending" });
}
