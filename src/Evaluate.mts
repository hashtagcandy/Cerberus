import { rank } from "./memory/MemoryManager.mts";
import { createMemory } from "./memory/MemoryTypes.mts";
import type { Memory } from "./memory/MemoryTypes.mts";

export function evaluate() {
  const rows:Memory[]=["Selenium explicit waits","Java build pipeline","Database query plan",
    "Browser login selector","Release checklist","Selenium login archived","Selenium login pending"].map((content,i)=>({
      ...createMemory({type:"semantic",content,tags:[],source:"user",importance:5,confidence:1}),
      id:"mem-"+i,status:i===5?"archived":i===6?"pending":"active"
    }));
  const start=performance.now();
  const cases=["Selenium timeout","Java pipeline","query plan","signin","release"];
  let hits=0,leaks=0;
  for (const [index,q] of cases.entries()) {
    const found=rank(rows,q);
    if (found.slice(0,3).some(m=>m.id==="mem-"+index)) hits++;
    leaks+=found.filter(m=>m.status!=="active").length;
  }
  const emptyHits=rank(rows,"").length+rank(rows,"unrelated").length;
  const passed=hits===cases.length && !leaks && !emptyHits;
  return {passed,hits,queries:cases.length,top3:hits/cases.length,leaks,emptyHits,
    elapsedMs:Math.round((performance.now()-start)*100)/100};
}
