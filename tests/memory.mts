import test from "node:test";
import assert from "node:assert/strict";
import { categories, createMemory, parseMemory } from "../src/memory/MemoryTypes.mts";
import type { MemoryInput } from "../src/memory/MemoryTypes.mts";

const input: MemoryInput = {type:"corrective", content:"Use explicit waits.", tags:["selenium"],
  source:"user", importance:9, confidence:1};
for (const type of categories) test(type + " survives JSON round trip", () => {
  const m = createMemory({...input,type});
  assert.equal(m.status,"pending");
  assert.notEqual(m.id,createMemory(input).id);
  assert.deepEqual(parseMemory(JSON.parse(JSON.stringify(m))),m);
});
test("input tags are independent and status cannot be injected",()=>{
  const raw = {...input,tags:["test"],status:"active"};
  const m = createMemory(raw);
  raw.tags.push("changed");
  assert.deepEqual(m.tags,["test"]);
  assert.equal(m.status,"pending");
});
test("reject malformed records",()=>{
  const m = createMemory(input);
  for (const patch of [{type:"bad"},{tags:[2]},{content:" "},{importance:0},{importance:11},
    {importance:1.5},{confidence:NaN},{confidence:-1},{confidence:1.1},{version:2},{id:"../x"},
    {source:"other"},{status:"unknown"},{createdAt:"bad"},{accessCount:-1},{extra:1},
    {lastAccessed:m.createdAt},{accessCount:1},{accessCount:1,lastAccessed:"1970-01-01T00:00:00.000Z"}])
    assert.throws(()=>parseMemory({...m,...patch}));
  for (const bad of [null,[],{},42]) assert.throws(()=>parseMemory(bad));
});
test("valid boundaries and access history",()=>{
  const m = createMemory({...input,source:"claude",importance:10,confidence:0});
  for (const status of ["active","archived"])
    assert.equal(parseMemory({...m,status,accessCount:1,lastAccessed:m.createdAt}).status,status);
});
