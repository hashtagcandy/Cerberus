import { FileManager } from "./utils/FileManager.mts";
import { MemoryStore } from "./memory/MemoryStore.mts";

type Job={id:string; task:"audit"|"stats"; state:"queued"|"done"|"failed"; attempts:number; result:string};
function parse(raw:unknown):Job[] {
  if (!Array.isArray(raw) || new Set(raw.map(j=>j?.id)).size!==raw.length) throw Error("Invalid queue");
  for (const j of raw) if (!j || typeof j.id!=="string" || !/^[a-z0-9_-]{1,64}$/.test(j.id) ||
    !["audit","stats"].includes(j.task) || !["queued","done","failed"].includes(j.state) ||
    !Number.isInteger(j.attempts) || j.attempts<0 || j.attempts>3 || typeof j.result!=="string")
    throw Error("Invalid job");
  return raw;
}
export function jobs() {return new FileManager().read("jobs.json",parse)??[];}
export function enqueue(id:string,task:string) {
  return new FileManager().update("jobs.json",parse,(old=[])=>{
    const prior=old.find(j=>j.id===id);
    if (prior && prior.task!==task) throw Error("Job ID already used");
    if (!prior) old.push({id,task:task as Job["task"],state:"queued",attempts:0,result:""});
    return old;
  });
}
// Work is read-only and results commit with queue state. A retry cannot repeat a side effect.
export function work() {
  return new FileManager().update("jobs.json",parse,(queue=[])=>{
    for(const job of queue) {
      if(job.state!=="queued") continue;
      job.attempts++;
      try {
        const rows=new MemoryStore().list();
        job.result=job.task==="audit" ? "Validated "+rows.length+" records" :
          JSON.stringify({total:rows.length,active:rows.filter(m=>m.status==="active").length});
        job.state="done";
      } catch {
        job.result="Store validation failed";
        if(job.attempts>=3) job.state="failed";
      }
    }
    return queue;
  });
}
