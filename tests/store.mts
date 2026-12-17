import test from "node:test";
import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { categories, createMemory } from "../src/memory/MemoryTypes.mts";
import { MemoryStore, parseStore } from "../src/memory/MemoryStore.mts";
import { FileManager } from "../src/utils/FileManager.mts";

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(),"cerberus-store-"));
  t.after(()=>rmSync(root,{recursive:true,force:true,maxRetries:5}));
  const store = new MemoryStore(root);
  const path = join(root,".cerberus","memory","store.json");
  const m = createMemory({type:"user",content:"Use TypeScript",tags:[],importance:5,confidence:1,source:"user"});
  return {root,store,path,m};
}

test("all groups survive a new Node process",t=>{
  const {root,store,m}=fixture(t);
  assert.deepEqual(store.list(),[]);
  for(const type of categories) store.add({...m,type,id:"mem-"+type});
  const url = new URL("../src/memory/MemoryStore.mts",import.meta.url).href;
  const result = spawnSync(process.execPath,["--input-type=module","-e",
    "import {MemoryStore} from "+JSON.stringify(url)+"; console.log(JSON.stringify(new MemoryStore().list()))"],
    {cwd:root,encoding:"utf8"});
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(JSON.parse(result.stdout),store.list());
  assert.equal(store.list("semantic").length,1);
  assert.equal(store.get("mem-user")?.content,m.content);
  assert.equal(store.get("missing"),undefined);
  assert.deepEqual(fixture(t).store.list(),[]);
});
test("duplicate rejection preserves disk across groups and instances",t=>{
  const {root,store,path,m}=fixture(t);
  const other=new MemoryStore(root);
  store.add(m);
  const before=readFileSync(path);
  assert.throws(()=>other.add(m),/Duplicate/);
  assert.throws(()=>other.add({...m,type:"semantic"}),/Duplicate/);
  assert.deepEqual(readFileSync(path),before);
  other.add({...m,id:"mem-second"});
  assert.equal(store.list("user").length,2);
});
test("pending only and detached results",t=>{
  const {store,m}=fixture(t);
  assert.throws(()=>store.add({...m,status:"active"}),/pending/);
  store.add(m).tags.push("edit");
  store.list()[0].content="changed";
  assert.deepEqual(store.get(m.id),m);
});
test("startup rejects invalid schemas, misplaced rows and duplicate IDs",t=>{
  const {root,store,m,path}=fixture(t);
  store.add(m);
  const data=JSON.parse(readFileSync(path,"utf8"));
  for(const patch of [{version:2},{groups:{}},{groups:{...data.groups,extra:[]}},
    {groups:{...data.groups,user:[{...m,confidence:3}]}},
    {groups:{...data.groups,semantic:[m]}},{groups:{...data.groups,user:[m,m]}}]){
    writeFileSync(path,JSON.stringify({...data,...patch}));
    assert.throws(()=>new MemoryStore(root));
  }
});
test("CLI fails on corrupt JSON and recovery restores previous snapshot",t=>{
  const {root,store,m,path}=fixture(t);
  const run=(cmd:string)=>spawnSync(process.execPath,[resolve("cerberus.mts"),cmd],{cwd:root}).status;
  assert.equal(run("init"),0);
  store.add(m); store.add({...m,id:"mem-second"});
  writeFileSync(path,"{");
  assert.equal(run("check"),1);
  assert.equal(run("init"),1);
  assert.equal(readFileSync(path,"utf8"),"{");
  unlinkSync(path);
  assert.throws(()=>store.list(),/Missing primary/);
  new FileManager(root).restore("store.json",parseStore);
  assert.deepEqual(store.list(),[m]);
  assert.equal(run("check"),0);
});

