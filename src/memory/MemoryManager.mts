import { MemoryStore } from "./MemoryStore.mts";
import { categories, createMemory } from "./MemoryTypes.mts";
import type { Memory, MemoryType } from "./MemoryTypes.mts";

export function clean(value: string) {
  if (typeof value !== "string" || !value.trim() || value.length > 4000 ||
      /[\x00-\x08\x0b-\x1f\x7f]/.test(value)) throw Error("Expected 1-4000 printable characters");
  return value.trim();
}
const normalize = (s: string) => s.normalize("NFKC").toLowerCase().trim().replace(/\s+/g," ");
function unique(rows: Memory[], m: Memory) {
  if (rows.some(r => r.id !== m.id && r.status !== "archived" &&
    normalize(r.content) === normalize(m.content))) throw Error("Duplicate content");
}
function find(rows: Memory[], id: string) {
  const m = rows.find(r=>r.id===id);
  if (!m) throw Error("Unknown memory ID");
  return m;
}

export class MemoryManager {
  store = new MemoryStore();
  propose(text: string, kind = "semantic", tags: string[] = [], source: "user"|"claude" = "user") {
    const type = kind as MemoryType;
    if (!categories.includes(type)) throw Error("Invalid category");
    const m = createMemory({type,content:clean(text),tags:tags.map(clean),
      importance:type==="corrective"?9:5,confidence:source==="user"?1:0.6,source});
    return this.store.transact(rows=>{unique(rows,m); rows.push(m); return m;});
  }
  change(action: string, id: string, text?: string) {
    return this.store.transact(rows=>{
      const m = find(rows,id);
      if (action==="forget") {
        rows.splice(rows.indexOf(m),1);
        return {removed:id,backup:"Previous snapshot may retain this record"};
      }
      if (action==="archive" && m.status!=="archived") m.status="archived";
      else if (action==="restore" && m.status==="archived") {
        unique(rows,m); m.status="pending";
      } else if (action==="approve" && m.status==="pending") {
        unique(rows,m);
        // One approved preference per topic. Older versions remain recoverable.
        if (m.type==="user" && m.tags[0]) {
          for (const r of rows) if (r.type==="user" && r.status==="active" &&
            r.tags[0]===m.tags[0]) r.status="archived";
        }
        m.status="active";
      } else if (action==="update" && m.status!=="archived") {
        m.content=clean(text!); unique(rows,m); m.status="pending";
      } else throw Error("Invalid transition from "+m.status);
      return m;
    });
  }
  recall(query: string, limit=1800, track=false) {
    if (!Number.isInteger(limit) || limit<1 || limit>12000) throw Error("Budget must be 1-12000 characters");
    const ranked = rank(this.store.list(),query);
    const chosen: Memory[]=[];
    let context="";
    for (const m of ranked) {
      const line=JSON.stringify({id:m.id,type:m.type,content:m.content});
      const next=context ? context+"\n"+line : line;
      if (next.length<=limit) {context=next; chosen.push(m);}
    }
    if (track && chosen.length) this.store.transact(rows=>{
      for (const hit of chosen) {
        const m=find(rows,hit.id);
        if (m.status!=="active" || m.content!==hit.content) throw Error("Memory changed. Retry");
        m.accessCount++; m.lastAccessed=new Date().toISOString();
      }
    });
    return {context,omitted:ranked.length-chosen.length,ids:chosen.map(m=>m.id)};
  }
}

const aliases = new Map([["waits","wait"],["waiting","wait"],["timeouts","timeout"],
  ["timeout","wait"],["signin","login"],["tests","test"],["testing","test"]]);
function words(text: string) {
  const tokens=normalize(text).match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set(tokens.filter(x=>x.length>1 && !["the","for","and","how","can","with","use","to","is"].includes(x))
    .map(x=>aliases.get(x)??x));
}
export function rank(rows: Memory[],query: string) {
  const q=words(query);
  if (!q.size) return [];
  const seen=new Set<string>();
  return rows.filter(m=>m.status==="active").map(m=>{
    const tags=words(m.tags.join(" ")), body=words(m.content);
    let score=0;
    for (const token of q) score+=tags.has(token)?3:body.has(token)?2:0;
    return {m,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score ||
    b.m.importance-a.m.importance || b.m.confidence-a.m.confidence || a.m.id.localeCompare(b.m.id))
    .map(x=>x.m).filter(m=>{
      const key=normalize(m.content);
      if(seen.has(key)) return false;
      seen.add(key); return true;
    });
}
