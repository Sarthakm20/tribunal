// Stand-in LLM. POST /mode {agentKey: behaviour}; GET /calls lists what arrived.
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const A="assets"; const who=[];
for (const d of ["advocates","judges"]) for (const f of fs.readdirSync(path.join(A,d))) {
  const t=fs.readFileSync(path.join(A,d,f),"utf8").replace(/\r/g,"").replace(/^---\n[\s\S]*?\n---\n/,"").trim();
  who.push([d==="judges"?f.slice(0,7):f.replace(".md",""), t.slice(0,150)]);
}
const adv=t=>({position:`Position ${t}`,points:[1,2,3].map(n=>({point:`Point ${n} ${t}`,facts:`Facts ${n}`})),strongest_point_against:{statement:"Against",answer:"Answer"},doubt:"Doubt",closing:`Closing ${t}`});
const judge=t=>({verdict:t==="judge-a"?"JUSTIFIED":"NOT JUSTIFIED",main_principle:`RULING-MARKER-${t}`,reasons:[1,2].map(n=>({reason:`Reason ${n} ${t}`,facts:"Facts"})),strongest_objection:{statement:"Objection",answer:"Answer"},doubt:"Doubt"});
let mode={}, calls=[], seen={};
http.createServer((q,r)=>{let b="";q.on("data",c=>b+=c).on("end",async()=>{
  const send=(s,o,h={})=>{r.writeHead(s,{"content-type":"application/json",...h});r.end(typeof o==="string"?o:JSON.stringify(o))};
  if(q.url==="/mode"){mode=JSON.parse(b);calls=[];seen={};return send(200,{});}
  if(q.url==="/calls")return send(200,calls);
  const j=JSON.parse(b), sys=j.messages[0].content.replace(/\r/g,"").trim(), all=JSON.stringify(j.messages);
  const k=(who.find(w=>sys.startsWith(w[1]))||["UNKNOWN"])[0]; seen[k]=(seen[k]||0)+1;
  calls.push({k,model:j.model,n:j.messages.length,seesRuling:/RULING-MARKER/.test(all),ownRetry:j.messages.length>2,t:Date.now()});
  await new Promise(x=>setTimeout(x,300));
  const good=JSON.stringify(k.startsWith("judge")?judge(k):adv(k)); const m=mode[k];
  const ans=(c,f="stop")=>send(200,{model:"fake/model-v1",choices:[{finish_reason:f,message:{role:"assistant",content:c}}]});
  if(m==="busy")return send(429,{error:{code:429,message:"busy"}},{"retry-after":"1"});
  if(m==="busy-once"&&seen[k]===1)return send(429,{},{"retry-after":"1"});
  if(m==="500")return send(500,{error:{code:500,message:"upstream broke key test-key-123"}});
  if(m==="empty")return ans(""); if(m==="cut")return ans(good.slice(0,40),"length");
  if(m==="bad")return ans("I think it was fine."); if(m==="bad-once"&&seen[k]===1)return ans("not json");
  if(m==="undecided")return ans(good.replace(/NOT JUSTIFIED|JUSTIFIED/,"UNDECIDED"));
  ans(good);
})}).listen(4111,"127.0.0.1",()=>console.log("fake up"));
