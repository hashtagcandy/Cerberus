import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {resolve,join} from "node:path";
import {tmpdir} from "node:os";
test("initialize, preserve edits and detect empty memory", t=>{
 const cwd=mkdtempSync(join(tmpdir(),"cerberus-"));
 t.after(()=>rmSync(cwd,{recursive:true,maxRetries:5}));
 const run=(cmd:string)=>spawnSync(process.execPath,[resolve("cerberus.mts"),cmd],{cwd}).status;
 assert.equal(run("check"),1);
 assert.equal(run("init"),0);
 const mem=join(cwd,".cerberus/MEMORY.md");
 writeFileSync(mem,"decision");
 assert.equal(run("init"),0);
 assert.equal(readFileSync(mem,"utf8"),"decision");
 writeFileSync(mem,"");
 assert.equal(run("check"),1);
 const instructions=join(cwd,"CLAUDE.md");
 writeFileSync(instructions,"existing");
 assert.equal(run("init"),1);
 assert.equal(readFileSync(instructions,"utf8"),"existing");
});

