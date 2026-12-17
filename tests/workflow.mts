import test from "node:test";
import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync,rmSync,writeFileSync,readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join,resolve } from "node:path";

function project(t:TestContext) {
  const cwd=mkdtempSync(join(tmpdir(),"cerberus-cli-"));
  t.after(()=>rmSync(cwd,{recursive:true,force:true,maxRetries:5}));
  function invoke(args:string[],input="",fail=false) {
    const r=spawnSync(process.execPath,[resolve("cerberus.mts"),...args],{cwd,encoding:"utf8",input});
    assert.equal(r.status,fail?1:0,r.stderr+" "+args[0]);
    if (!fail && r.stdout.trim()) return JSON.parse(r.stdout);
  }
  return {cwd,run:(...args:string[])=>invoke(args),bad:(...args:string[])=>invoke(args,"",true),
    hook:(event:object)=>invoke(["hook"],JSON.stringify(event))};
}
test("approval, duplicate handling, budget, edits, access and deletion",t=>{
  const {run,bad}=project(t);
  const {id}=run("remember","Selenium explicit waits","corrective","login,selenium");
  bad("remember","  SELENIUM   explicit waits ");
  assert.equal(run("recall","timeout").context,"");
  run("approve",id);
  bad("approve",id);
  assert.equal(run("context","timeout","10").omitted,1);
  assert.deepEqual(run("recall","signin").ids,[id]);
  assert.equal(run("get",id).accessCount,1);
  assert.equal(run("update",id,"Review selectors").status,"pending");
  run("archive",id);
  bad("approve",id);
  assert.equal(run("restore",id).status,"pending");
  run("forget",id);
  assert.equal(run("get",id),null);
  bad("approve",id);
  bad("remember","");
  bad("recall","x","-10");
});
test("profile replacement, rollback, hook protocol and isolation",t=>{
  const {run,hook,cwd}=project(t);
  const start={hook_event_name:"SessionStart"};
  const first=run("profile","Tone","concise","requested").id;
  assert.deepEqual(hook(start),{});
  run("approve",first);
  const second=run("profile","tone","detailed","requested again").id;
  run("approve",second);
  assert.equal(run("get",first).status,"archived");
  const output=hook(start).hookSpecificOutput;
  assert.match(output.additionalContext,/detailed/);
  assert.doesNotMatch(output.additionalContext,/concise/);
  run("restore",first); run("approve",first);
  assert.match(hook(start).hookSpecificOutput.additionalContext,/concise/);
  const prompt={hook_event_name:"UserPromptSubmit",prompt:"tone private-xyz"};
  assert.equal(hook(prompt).hookSpecificOutput.hookEventName,"UserPromptSubmit");
  assert.deepEqual(project(t).hook(prompt),{});
  assert.doesNotMatch(readFileSync(join(cwd,".cerberus/memory/store.json"),"utf8"),/private-xyz/);
});
test("checkpoint evidence changes invalidate session injection",t=>{
  const {cwd,run,hook,bad}=project(t);
  writeFileSync(join(cwd,"report.txt"),"passed");
  run("checkpoint","login","checked","passed","none","rerun","report.txt");
  assert.equal(run("resume").stale,false);
  assert.match(hook({hook_event_name:"SessionStart"}).hookSpecificOutput.additionalContext,/rerun/);
  writeFileSync(join(cwd,"report.txt"),"failed");
  assert.equal(run("resume").stale,true);
  assert.deepEqual(hook({hook_event_name:"SessionStart"}),{});
  bad("checkpoint","a","b","c","d","e",resolve("test.mts"));
});
test("learning and procedures require approval and match relevant queries",t=>{
  const {run}=project(t);
  const fix=run("reflect","login","sleep","explicit waits","failed rerun");
  const proc=run("procedure","login","browser","check locator","rerun","revert");
  assert.equal(fix.status,"pending");
  assert.equal(proc.type,"procedural");
  run("approve",proc.id);
  assert.deepEqual(run("context","login").ids,[proc.id]);
  assert.equal(run("context","database").context,"");
  run("approve",fix.id);
  assert.equal(run("context","login").ids[0],fix.id);
  assert.ok(run("evaluate").passed);
});
test("queue deduplicates jobs, restricts tasks and stops retrying",t=>{
  const {run,bad,cwd}=project(t);
  bad("enqueue","x","shell");
  run("enqueue","one","stats");
  assert.equal(run("enqueue","one","stats").length,1);
  bad("enqueue","one","audit");
  assert.equal(run("worker")[0].state,"done");
  assert.equal(run("worker")[0].attempts,1);
  run("enqueue","two","audit");
  writeFileSync(join(cwd,".cerberus/memory/store.json"),"{");
  for(let i=0;i<4;i++) run("worker");
  const row=run("jobs")[1];
  assert.equal(row.state,"failed");
  assert.equal(row.attempts,3);
});
test("one-shot background worker commits a queued job",async t=>{
  const {run}=project(t);
  run("enqueue","bg","audit");
  assert.ok(run("background").pid);
  for(let i=0;i<25;i++) {
    if (run("jobs")[0].state==="done") return;
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.fail("Worker did not complete");
});
test("oversized notes are omitted whole and shorter matches still fit",t=>{
  const {run}=project(t);
  const big=run("remember","login "+"x".repeat(1000),"corrective");
  const small=run("remember","login test");
  run("approve",big.id);
  run("approve",small.id);
  const result=run("context","login","200");
  assert.equal(result.omitted,1);
  assert.deepEqual(result.ids,[small.id]);
  assert.equal(JSON.parse(result.context).id,small.id);
  assert.ok(result.context.length<=200);
});
