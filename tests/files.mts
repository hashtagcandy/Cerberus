import test from "node:test";
import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync, unlinkSync, symlinkSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { FileManager } from "../src/utils/FileManager.mts";
import { createMemory, parseMemory } from "../src/memory/MemoryTypes.mts";

const name = "example.json";
function number(x: unknown) {
  if (typeof x !== "number" || !Number.isFinite(x)) throw Error("Invalid number");
  return x;
}
function setup(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(),"cerberus-"));
  t.after(()=>rmSync(root,{recursive:true,force:true,maxRetries:5}));
  const db = new FileManager(root);
  const path = join(root,".cerberus","memory",name);
  const put = (x:number)=>db.update(name,number,()=>x);
  return {root,db,path,put};
}
test("memory survives reopening and stays project local",t=>{
  const {root,db} = setup(t);
  const m = createMemory({type:"user",content:"Use TypeScript",tags:[],importance:5,confidence:1,source:"user"});
  db.update(name,parseMemory,()=>m);
  assert.deepEqual(new FileManager(root).read(name,parseMemory),m);
  assert.equal(setup(t).db.read(name,parseMemory),undefined);
});
test("corrupt primary cannot overwrite backup",t=>{
  const {db,path,put}=setup(t);
  put(1); put(2);
  writeFileSync(path,"{");
  assert.throws(()=>put(3));
  assert.equal(db.restore(name,number),1);
  assert.equal(db.read(name,number),1);
});
test("missing primary requires recovery and bad backup fails closed",t=>{
  const {db,path,put}=setup(t);
  put(1); put(2); unlinkSync(path);
  assert.throws(()=>put(3),/Missing primary/);
  db.restore(name,number);
  writeFileSync(path+".bak","false");
  assert.throws(()=>db.restore(name,number));
  assert.equal(db.read(name,number),1);
});
test("invalid updates and thrown callbacks release the lock",t=>{
  const {db,put,root}=setup(t);
  put(4);
  assert.throws(()=>put(NaN));
  assert.throws(()=>db.update(name,number,()=>{throw Error("cancel");}));
  assert.equal(db.update(name,number,n=>n!+1),5);
  assert.deepEqual(readdirSync(join(root,".cerberus","memory")).sort(),[name,name+".bak"]);
});
test("second process cannot write during an update",t=>{
  const {root,db,put}=setup(t);
  put(1);
  db.update(name,number,n=>{
    const url=new URL("../src/utils/FileManager.mts",import.meta.url).href;
    const code = "import {FileManager} from "+JSON.stringify(url)+
      "; new FileManager().update('example.json',Number,()=>99)";
    const child=spawnSync(process.execPath,["--input-type=module","-e",code],{cwd:root,encoding:"utf8"});
    assert.match(child.stderr,/EEXIST/);
    return n!+1;
  });
  assert.equal(db.read(name,number),2);
});
test("reject paths, devices and non-directories",t=>{
  const {db,root}=setup(t);
  for(const bad of ["../x.json","a/b.json","con.json","a.json:bad","a.txt","C:\\a.json"])
    assert.throws(()=>db.read(bad,number),/Invalid name/);
  writeFileSync(join(root,".cerberus"),"blocked");
  assert.throws(()=>db.read(name,number),/real directory/);
});
test("reject linked directory",t=>{
  const {root,db}=setup(t);
  try { symlinkSync(setup(t).root,join(root,".cerberus"),"junction"); }
  catch(error) {
    if ((error as NodeJS.ErrnoException).code === "EPERM") return t.skip("Link creation denied");
    throw error;
  }
  assert.throws(()=>db.read(name,number),/real directory/);
});


