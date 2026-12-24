// Operator check, run from the repo root against a built app on :3111 with
// OPENROUTER_BASE_URL=http://127.0.0.1:4111 (tools/e2e/fake-llm.mjs) and a throwaway Postgres.
import fs from "node:fs";
const B="http://localhost:3111", F="http://127.0.0.1:4111";
const post=(u,b)=>fetch(u,{method:"POST",body:b===undefined?undefined:JSON.stringify(b)}).then(async r=>({s:r.status,b:await r.json()}));
const get=u=>fetch(u).then(async r=>({s:r.status,b:await r.json()}));
const sheet=fs.readFileSync("assets/charge-sheets/TRB-JS-001.md","utf8");
const ADV=["jon-snow","tyrion-lannister","daenerys-targaryen","grey-worm"], J=["judge-a","judge-b","judge-c"];
async function scenario(name,mode){
  await post(F+"/mode",mode); const c=await post(B+"/api/runs",{chargeSheet:sheet,version:process.argv[2]??"one-model"}); const id=c.b.id;
  const early=await post(`${B}/api/runs/${id}/agents/judge-a`);
  await Promise.all(ADV.flatMap(k=>[post(`${B}/api/runs/${id}/agents/${k}`),post(`${B}/api/runs/${id}/agents/${k}`)]));
  const js=await Promise.all(J.map(k=>post(`${B}/api/runs/${id}/agents/${k}`)));
  // duplicates of a claimed agent return at once, so wait for the run to settle
  let v; for(let i=0;i<40;i++){v=(await get(`${B}/api/runs/${id}`)).b.run; if(!v.agents.some(a=>a.status==="running"))break; await new Promise(r=>setTimeout(r,500));}
  const calls=(await get(F+"/calls")).b;
  console.log(`\n## ${name}: create ${c.s}, early judge ${early.s}, judges ${js.map(x=>x.s)}, run ${v.status}`);
  for(const a of v.agents) console.log("  ",a.key,a.status,a.output?.verdict??"",`att ${a.attempts} waits ${a.busyWaits}`,a.error??"",a.notRunBecauseAdvocate?.name??"");
  console.log("   LLM calls",calls.length,"| judge saw another ruling:",calls.some(x=>x.seesRuling&&!x.ownRetry),"| models",[...new Set(calls.map(x=>x.model))].join());
  console.log("   key leaked:",JSON.stringify((await get(`${B}/api/runs/${id}?detail=1`)).b).includes("test-key-123"),"| sheet exact:",v.chargeSheet===sheet);
}
await scenario("happy",{});
await scenario("advocate 500",{"grey-worm":"500"});
await scenario("judge bad format",{"judge-b":"bad"});
await scenario("judge undecided",{"judge-c":"undecided"});
await scenario("fixes itself",{"jon-snow":"bad-once","judge-a":"busy-once"});
await scenario("busy, empty",{"judge-a":"busy","judge-b":"empty","judge-c":"cut"});
console.log("\nunknown run",(await get(B+"/api/runs/nope")).s, "| bad sheet",JSON.stringify(await post(B+"/api/runs",{chargeSheet:"hi",version:"one-model"})).slice(0,300));
