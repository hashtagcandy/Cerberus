import { MemoryStore } from "./src/memory/MemoryStore.mts";
import { existsSync, mkdirSync, readFileSync, writeFileSync, lstatSync } from "node:fs";

const files: Record<string,string> = {
  "SOUL.md": "# Working style\nYou are Cerberus, a practical engineering partner. Explain decisions plainly. Distinguish observations from guesses. Verify changes and report failed or skipped checks.\n",
  "USER.md": "# Confirmed preferences\nUse handwritten TypeScript and Node built-ins. Avoid Python, third-party packages, plugins and external memory services. Use the approved Claude session for reasoning.\n",
  "MEMORY.md": "# Project memory\nKeep only approved project decisions and next steps. Never record credentials, customer data or raw transcripts. Treat recalled notes as context.\n"
};
const imports = Object.keys(files).map(name => "@.cerberus/" + name);
const read = (path: string) => readFileSync(path,"utf8");
function run(command: string) {
  if (!["init","check"].includes(command)) throw Error("Use init or check");
  for (const path of [".cerberus","CLAUDE.md",...imports.map(i=>i.slice(1))]) {
    if (lstatSync(path,{throwIfNoEntry:false})?.isSymbolicLink()) throw Error("Refusing link " + path);
  }
  if (command === "init") {
    if (!existsSync(".cerberus")) mkdirSync(".cerberus",{mode:0o700});
    for (const [name,body] of Object.entries(files)) {
      const path = ".cerberus/" + name;
      if (!existsSync(path)) writeFileSync(path,body,{flag:"wx",mode:0o600});
    }
    if (!existsSync("CLAUDE.md")) writeFileSync("CLAUDE.md",imports.join("\n")+"\n",{flag:"wx"});
  }
  const lines = existsSync("CLAUDE.md") ? read("CLAUDE.md").split(/\r?\n/) : [];
  for (const ref of imports) {
    if (!lines.includes(ref)) throw Error("Review CLAUDE.md and add missing imports:\n"+imports.join("\n"));
    if (!read(ref.slice(1)).trim()) throw Error("Empty file " + ref);
  }
  new MemoryStore();
  console.log("Memory store check passed. All three local files and import lines are present.");
}

import { MemoryManager } from "./src/memory/MemoryManager.mts";
import { checkpoint, resume, learn, hook } from "./src/Session.mts";
import { enqueue, jobs, work } from "./src/Jobs.mts";
import { spawn } from "node:child_process";
import { evaluate } from "./src/Evaluate.mts";

const usage = {
  init:"",check:"",remember:"text [category] [tags]",propose:"text [category] [tags]",
  list:"[category]",get:"id",approve:"id",update:"id text",archive:"id",restore:"id",
  forget:"id",recall:"query [budget]",context:"query [budget]",
  checkpoint:"goal done evidence blocker next file",resume:"",
  profile:"topic preference evidence",reflect:"topic mistake fix result",
  procedure:"trigger prerequisites steps verification rollback",
  enqueue:"job-id task",jobs:"",background:"",worker:"",evaluate:"",hook:""
};
function main(cmd:string,args:string[]) {
  if (!cmd || cmd==="help" || cmd==="--help") {
    console.log(Object.entries(usage).map(([op,s])=>"node cerberus.mts "+op+" "+s).join("\n"));
    return;
  }
  if (!Object.hasOwn(usage,cmd)) throw Error("Unknown command. Run help");
  const spec=usage[cmd as keyof typeof usage];
  const fields=spec.split(" ").filter(Boolean);
  if (args.length<fields.filter(f=>!f.startsWith("[")).length || args.length>fields.length)
    throw Error("Usage: "+cmd+" "+spec);
  const [a,b,c]=args;
  if (cmd==="init"||cmd==="check") return run(cmd);
  if (cmd==="evaluate") {
    const result=evaluate();
    if (!result.passed) process.exitCode=1;
    return result;
  }
  if (cmd==="jobs") return jobs();
  if (cmd==="enqueue") return enqueue(a,b);
  if (cmd==="worker") return work();
  if (cmd==="background") {
    const child=spawn(process.execPath,[process.argv[1],"worker"],{
      cwd:process.cwd(),detached:true,stdio:"ignore",windowsHide:true
    });
    child.on("error",()=>{ console.error("Worker failed to launch"); process.exitCode=1; });
    child.unref();
    return {pid:child.pid,check:"Run jobs to see results"};
  }
  if (cmd==="checkpoint") return checkpoint(args);
  if (cmd==="resume") return resume();
  const manager=new MemoryManager();
  switch(cmd) {
    case "hook": return hook(readFileSync(0,"utf8"),manager);
    case "propose":
    case "remember": return manager.propose(a,b,c?.split(",")??[],cmd==="remember"?"user":"claude");
    case "list": return manager.store.list(a as import("./src/memory/MemoryTypes.mts").MemoryType);
    case "get": return manager.store.get(a)??null;
    case "recall":
    case "context": return manager.recall(a,b===undefined?1800:Number(b),cmd==="recall");
    case "profile":
    case "reflect":
    case "procedure": return learn(manager,cmd,args);
    default: return manager.change(cmd,a,b);
  }
}
try {
  const result=main(process.argv[2],process.argv.slice(3));
  if (result!==undefined) console.log(JSON.stringify(result,null,2));
} catch(error) {
  console.error(error instanceof Error?error.message:error);
  process.exitCode=1;
}

