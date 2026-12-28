import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "../../db/queries";
import { agentResults, runs } from "../../db/schema";
import { loadChargeSheetText } from "../assets/load";
import { createOpenRouterClient } from "../llm/openrouter";
import { SEVEN_MODELS, type Version } from "../models";
import {
  ACTIVE_RUN_WINDOW_MS,
  AGENT_KEYS,
  continueRun,
  createRun,
  findActiveRun,
  getRun,
  listRuns,
  runAgent,
  type RunDeps,
} from "./service";
import {
  ADVOCATE_KEYS,
  advocateJson,
  CHARGE_SHEET,
  fakeClient,
  happyResponder,
  JUDGE_KEYS,
  judgeJson,
  makeDeps,
  makeTestDb,
  MODEL,
  ok,
  type Responder,
} from "./test-helpers";

let db: Db;

beforeAll(async () => {
  db = await makeTestDb();
});

beforeEach(async () => {
  await db.delete(runs); // agent rows go with them (cascade)
});

async function newRun(
  deps: RunDeps,
  version: Version = "one-model",
): Promise<string> {
  const created = await createRun(deps, CHARGE_SHEET, version);
  if (!created.ok) throw new Error("The test charge sheet was rejected");
  return created.id;
}

async function runAdvocates(deps: RunDeps, id: string) {
  await Promise.all(ADVOCATE_KEYS.map((key) => runAgent(deps, id, key)));
}

async function runAll(deps: RunDeps, id: string) {
  await runAdvocates(deps, id);
  await Promise.all(JUDGE_KEYS.map((key) => runAgent(deps, id, key)));
}

describe("createRun (FR-1.2, FR-1.4, FR-2.1, FR-2.7)", () => {
  it("stores the run and 7 pending agents, the sheet exactly as submitted", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    const sheet = `${CHARGE_SHEET}\n\n## My extra heading\nKept as written.\n`;
    const created = await createRun(deps, sheet, "one-model");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const [run] = await db.select().from(runs);
    expect(run.chargeSheet).toBe(sheet);
    expect(run.version).toBe("one-model");
    expect(run.caseId).toBe("TRB-JS-001");

    const rows = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.runId, created.id));
    expect(rows.map((r) => r.agentKey).sort()).toEqual([...AGENT_KEYS].sort());
    expect(rows.every((r) => r.status === "pending")).toBe(true);
    expect(rows.filter((r) => r.role === "advocate")).toHaveLength(4);
    expect(rows.filter((r) => r.role === "judge")).toHaveLength(3);
    // FR-2.7: version 1 requests the same model for all 7.
    expect(new Set(rows.map((r) => r.modelRequested))).toEqual(new Set([MODEL]));
  });

  it("a version 2 run stores its version and 7 different requested models (FR-2.7)", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()), { env: {} });
    const id = await newRun(deps, "seven-models");
    const [run] = await db.select().from(runs);
    expect(run.version).toBe("seven-models");
    const rows = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.runId, id));
    expect(new Set(rows.map((r) => r.modelRequested)).size).toBe(7);
    for (const row of rows) {
      expect(row.modelRequested).toBe(
        SEVEN_MODELS[row.agentKey as keyof typeof SEVEN_MODELS],
      );
    }
  });

  it("returns every problem at once and creates nothing for an invalid sheet", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    const bad = "# Charge sheet\n\n## Case ID\nX\n";
    const created = await createRun(deps, bad, "one-model");
    expect(created.ok).toBe(false);
    if (created.ok) return;
    expect(created.errors).toContain("Missing section: Question");
    expect(created.errors).toContain("Missing section: Agreed facts");
    expect(created.errors.length).toBeGreaterThan(2);
    expect(await db.select().from(runs)).toHaveLength(0);
    expect(await db.select().from(agentResults)).toHaveLength(0);
  });

  it("stores no model when none is configured, and the agent then fails with the plain reason", async () => {
    // The real client refuses an empty model before it makes any request.
    const client = createOpenRouterClient({
      apiKey: "test-key",
      fetchImpl: async () => {
        throw new Error("no request should be made without a model");
      },
    });
    const deps = makeDeps(db, client, { env: {} });
    const id = await newRun(deps);
    const rows = await db.select().from(agentResults);
    expect(rows.every((r) => r.modelRequested === null)).toBe(true);

    const result = await runAgent(deps, id, "jon-snow");
    expect(result.kind === "state" && result.agent.status).toBe("failed");
    expect(result.kind === "state" && result.agent.error).toBe(
      "The server has no model configured",
    );
  });
});

describe("a full run", () => {
  it("runs 7 agents as 7 separate calls, all ok, run complete, same requested model", async () => {
    const client = fakeClient(happyResponder());
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAll(deps, id);

    const run = await getRun(deps, id);
    expect(run?.status).toBe("complete");
    expect(run?.agents.map((a) => a.status)).toEqual(Array(7).fill("ok"));
    expect(run?.agents.map((a) => a.key)).toEqual([...AGENT_KEYS]);

    expect(client.calls).toHaveLength(7);
    expect(new Set(client.calls.map((c) => c.who)).size).toBe(7);
    expect(new Set(client.calls.map((c) => c.model))).toEqual(new Set([MODEL]));
    // Each call starts from its own fresh messages: the 2 of the first attempt.
    expect(client.calls.every((c) => c.messages.length === 2)).toBe(true);

    const rows = await db.select().from(agentResults);
    for (const row of rows) {
      expect(row.modelRequested).toBe(MODEL);
      expect(row.modelUsed).toBe(MODEL);
      expect(row.attempts).toBe(1);
      expect(row.busyWaits).toBe(0);
      expect(row.prompt).toHaveLength(2);
      expect(row.rawOutput).toBeTruthy();
      expect(row.output).toBeTruthy();
      expect(row.error).toBeNull();
      expect(row.startedAt).not.toBeNull();
      expect(row.finishedAt).not.toBeNull();
    }
  });

  it("every agent receives the charge sheet exactly as stored (FR-1.4)", async () => {
    const client = fakeClient(happyResponder());
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAll(deps, id);
    const sheet = loadChargeSheetText("TRB-JS-001");
    for (const call of client.calls) {
      expect(call.messages[1].content).toContain(sheet);
    }
  });

  it("the judge list is in the order A, B, C and carries no combined field", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    const id = await newRun(deps);
    await runAll(deps, id);
    const run = await getRun(deps, id);
    expect(run?.agents.slice(4).map((a) => a.key)).toEqual(JUDGE_KEYS);
    expect(Object.keys(run ?? {}).sort()).toEqual(
      ["agents", "caseId", "chargeSheet", "createdAt", "id", "status", "version"],
    );
  });
});

describe("isolation on stored data (FR-2.2, FR-2.3, FR-2.6)", () => {
  it("judges B and C, run after A has finished, never see A's output", async () => {
    const SENTINEL_A = "SENTINEL-FROM-JUDGE-A-7f3a";
    const respond: Responder = (call) => {
      if (call.who === "judge-a") {
        return ok(
          JSON.stringify({
            ...JSON.parse(judgeJson("JUSTIFIED", SENTINEL_A)),
            main_principle: SENTINEL_A,
          }),
        );
      }
      return happyResponder()(call, 0);
    };
    const client = fakeClient(respond);
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAdvocates(deps, id);
    await runAgent(deps, id, "judge-a");
    await runAgent(deps, id, "judge-b");
    await runAgent(deps, id, "judge-c");

    const rows = await db.select().from(agentResults);
    const byKey = Object.fromEntries(rows.map((r) => [r.agentKey, r]));
    // The sentinel really was stored as A's output...
    expect(JSON.stringify(byKey["judge-a"].output)).toContain(SENTINEL_A);
    // ...and appears in no other stored prompt.
    for (const key of ["judge-b", "judge-c"]) {
      expect(JSON.stringify(byKey[key].prompt)).not.toContain(SENTINEL_A);
    }
    // The calls the client actually received agree with what was stored.
    for (const call of client.calls.filter((c) => c.who !== "judge-a")) {
      expect(JSON.stringify(call.messages)).not.toContain(SENTINEL_A);
    }
    // Judge prompts do hold all 4 arguments.
    for (const key of JUDGE_KEYS) {
      const text = JSON.stringify(byKey[key].prompt);
      for (const advocate of ADVOCATE_KEYS) {
        expect(text).toContain(`Position ${advocate}`);
      }
    }
    // Advocates see no other advocate's text.
    for (const key of ADVOCATE_KEYS) {
      for (const other of ADVOCATE_KEYS.filter((k) => k !== key)) {
        expect(JSON.stringify(byKey[key].prompt)).not.toContain(
          `Position ${other}`,
        );
      }
    }
  });
});

describe("one call per agent (section 6.1)", () => {
  it("two simultaneous requests for one agent make one client call", async () => {
    const client = fakeClient(async (call, i) => {
      await new Promise((r) => setTimeout(r, 20));
      return happyResponder()(call, i);
    });
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    const [a, b] = await Promise.all([
      runAgent(deps, id, "jon-snow"),
      runAgent(deps, id, "jon-snow"),
    ]);
    expect(client.calls).toHaveLength(1);
    expect(a.kind).toBe("state");
    expect(b.kind).toBe("state");
    const [row] = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.agentKey, "jon-snow"));
    expect(row.status).toBe("ok");
  });

  it("calling again for an agent that is ok or failed returns the stored state with no new call", async () => {
    const client = fakeClient((call, i) =>
      call.who === "grey-worm"
        ? { kind: "error", message: "The model returned an empty answer" }
        : happyResponder()(call, i),
    );
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAdvocates(deps, id);
    expect(client.calls).toHaveLength(4);
    const again = await runAgent(deps, id, "grey-worm");
    const againOk = await runAgent(deps, id, "jon-snow");
    expect(client.calls).toHaveLength(4);
    expect(again.kind === "state" && again.agent.status).toBe("failed");
    expect(againOk.kind === "state" && againOk.agent.status).toBe("ok");
  });
});

describe("failures (FR-2.5, FR-4.2 to FR-4.9)", () => {
  it("one failed advocate: judges are refused, run is failed, no judge call", async () => {
    const client = fakeClient((call, i) =>
      call.who === "daenerys-targaryen"
        ? { kind: "error", message: "Could not reach OpenRouter" }
        : happyResponder()(call, i),
    );
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAdvocates(deps, id);
    const refusals = await Promise.all(
      JUDGE_KEYS.map((key) => runAgent(deps, id, key)),
    );
    for (const r of refusals) {
      expect(r.kind).toBe("refused");
      if (r.kind === "refused") {
        expect(r.message).toBe("Not run: advocate Daenerys Targaryen failed");
      }
    }
    expect(client.calls.some((c) => JUDGE_KEYS.includes(c.who as never))).toBe(
      false,
    );
    const run = await getRun(deps, id);
    expect(run?.status).toBe("failed");
    const judges = run?.agents.slice(4);
    expect(judges?.map((j) => j.status)).toEqual(Array(3).fill("not_run"));
    expect(judges?.[0].notRunBecauseAdvocate).toEqual({
      key: "daenerys-targaryen",
      name: "Daenerys Targaryen",
    });
    // The judge rows stay pending in storage: not run is a display state.
    const stored = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.role, "judge"));
    expect(stored.every((r) => r.status === "pending")).toBe(true);
    // The advocates that did succeed are still shown.
    expect(run?.agents.filter((a) => a.status === "ok")).toHaveLength(3);
  });

  it("a judge is refused while advocates are still pending", async () => {
    const client = fakeClient(happyResponder());
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAgent(deps, id, "jon-snow");
    const result = await runAgent(deps, id, "judge-a");
    expect(result.kind).toBe("refused");
    expect(client.calls).toHaveLength(1);
  });

  it("one failed judge: the other two rulings are kept and the run is failed", async () => {
    const client = fakeClient((call, i) =>
      call.who === "judge-b" ? ok("this is not json") : happyResponder()(call, i),
    );
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAll(deps, id);
    const run = await getRun(deps, id, { detail: true });
    expect(run?.status).toBe("failed");
    const [a, b, c] = run?.agents.slice(4) ?? [];
    expect(a.status).toBe("ok");
    expect(c.status).toBe("ok");
    expect(a.output).toBeTruthy();
    expect(b).toMatchObject({
      status: "failed",
      attempts: 2,
      output: null,
      rawOutput: "this is not json",
      error:
        "Output is not valid JSON. The answer must be the JSON object alone, starting with {, with no text before it.",
    });
  });

  it("a format error is retried once and then ok with 2 attempts stored", async () => {
    let first = true;
    const client = fakeClient((call, i) => {
      if (call.who === "tyrion-lannister" && first) {
        first = false;
        return ok("oops");
      }
      return happyResponder()(call, i);
    });
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAdvocates(deps, id);
    const [row] = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.agentKey, "tyrion-lannister"));
    expect(row.status).toBe("ok");
    expect(row.attempts).toBe(2);
    expect(row.prompt).toHaveLength(4);
  });

  it("a busy provider is waited out, the wait count is stored, the same model is asked", async () => {
    let busy = 2;
    const client = fakeClient((call, i) => {
      if (call.who === "judge-c" && busy > 0) {
        busy -= 1;
        return { kind: "busy" };
      }
      return happyResponder()(call, i);
    });
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAll(deps, id);
    const [row] = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.agentKey, "judge-c"));
    expect(row.status).toBe("ok");
    expect(row.busyWaits).toBe(2);
    expect(deps.slept).toEqual([5_000, 15_000]);
    expect(
      new Set(client.calls.filter((c) => c.who === "judge-c").map((c) => c.model)),
    ).toEqual(new Set([MODEL]));
  });

  it("in version 2 every call uses its own participant's model, also on retry and after a busy wait", async () => {
    let tyrionFirst = true;
    let judgeBusy = 1;
    const client = fakeClient((call, i) => {
      if (call.who === "tyrion-lannister" && tyrionFirst) {
        tyrionFirst = false;
        return ok("oops");
      }
      if (call.who === "judge-b" && judgeBusy > 0) {
        judgeBusy -= 1;
        return { kind: "busy" };
      }
      return happyResponder()(call, i);
    });
    const deps = makeDeps(db, client, { env: {} });
    const id = await newRun(deps, "seven-models");
    await runAll(deps, id);
    expect(client.calls.length).toBeGreaterThanOrEqual(9);
    for (const call of client.calls) {
      expect(call.model).toBe(SEVEN_MODELS[call.who]);
    }
    expect(client.calls.filter((c) => c.who === "tyrion-lannister")).toHaveLength(2);
    expect(client.calls.filter((c) => c.who === "judge-b")).toHaveLength(2);
    const view = await getRun(deps, id);
    expect(view?.status).toBe("complete");
  });

  it("a provider that stays busy fails the agent with that reason", async () => {
    const client = fakeClient((call, i) =>
      call.who === "jon-snow" ? { kind: "busy" } : happyResponder()(call, i),
    );
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAgent(deps, id, "jon-snow");
    const [row] = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.agentKey, "jon-snow"));
    expect(row.status).toBe("failed");
    expect(row.busyWaits).toBe(2);
    expect(row.error).toContain("busy");
    expect(row.output).toBeNull();
  });

  it("the agent time limit fails the agent with the stated reason", async () => {
    const client = fakeClient(
      () => new Promise<never>(() => {}), // never answers
    );
    const deps = makeDeps(db, client, { agentLimitMs: 30 });
    const id = await newRun(deps);
    await runAgent(deps, id, "jon-snow");
    const [row] = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.agentKey, "jon-snow"));
    expect(row).toMatchObject({
      status: "failed",
      error: "Timed out: no answer within 4 minutes",
    });
  });

  it("an unexpected exception ends as failed, never left running", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    const id = await newRun(deps);
    await runAdvocates(deps, id);
    // Damage a stored argument so the judge prompt cannot be built.
    await db
      .update(agentResults)
      .set({ output: { broken: true } })
      .where(eq(agentResults.agentKey, "grey-worm"));
    const result = await runAgent(deps, id, "judge-a");
    expect(result.kind === "state" && result.agent.status).toBe("failed");
    const [row] = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.agentKey, "judge-a"));
    expect(row.status).toBe("failed");
    expect(row.error).toBe(
      "The server hit an unexpected error while running this agent",
    );
    expect(row.finishedAt).not.toBeNull();
  });

  it("uses the model stored with the row, not the current environment", async () => {
    const client = fakeClient(happyResponder());
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    deps.env = { TRIBUNAL_MODEL: "other/model-changed-later" };
    await runAgent(deps, id, "jon-snow");
    expect(client.calls[0].model).toBe(MODEL);
  });

  it("the stored model_used is what the provider reported, not the request", async () => {
    const client = fakeClient((call, i) =>
      call.who === "jon-snow"
        ? ok(advocateJson("a"), "provider/reported-name")
        : happyResponder()(call, i),
    );
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAgent(deps, id, "jon-snow");
    const [row] = await db
      .select()
      .from(agentResults)
      .where(eq(agentResults.agentKey, "jon-snow"));
    expect(row.modelRequested).toBe(MODEL);
    expect(row.modelUsed).toBe("provider/reported-name");
  });

  it("a row stuck in running for over 5 minutes is shown as failed", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    const id = await newRun(deps);
    await db
      .update(agentResults)
      .set({ status: "running", startedAt: new Date(deps.clock.t) })
      .where(eq(agentResults.agentKey, "jon-snow"));
    deps.clock.t += 5 * 60 * 1000 + 1;
    const run = await getRun(deps, id);
    expect(run?.status).toBe("failed");
    expect(run?.agents[0]).toMatchObject({
      status: "failed",
      error: "Timed out: no result after 5 minutes",
    });
  });
});

describe("getRun and listRuns", () => {
  it("returns null for an unknown or malformed id", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    expect(await getRun(deps, "not-a-uuid")).toBeNull();
    expect(
      await getRun(deps, "00000000-0000-4000-8000-000000000000"),
    ).toBeNull();
  });

  it("leaves out prompts and raw output unless detail is asked for", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    const id = await newRun(deps);
    await runAgent(deps, id, "jon-snow");
    const light = await getRun(deps, id);
    expect(light?.agents[0]).not.toHaveProperty("prompt");
    expect(light?.agents[0]).not.toHaveProperty("rawOutput");
    const full = await getRun(deps, id, { detail: true });
    expect(full?.agents[0].prompt).toHaveLength(2);
    expect(full?.agents[0].rawOutput).toBeTruthy();
  });

  it("lists the newest 50, newest first; verdicts by judge only for complete runs", async () => {
    const client = fakeClient(happyResponder());
    const deps = makeDeps(db, client);
    const completeId = await newRun(deps);
    await runAll(deps, completeId);
    deps.clock.t += 1000;
    const failedId = await newRun(
      makeDeps(db, fakeClient(() => ({ kind: "error", message: "x" }))),
    );
    await runAgent(
      makeDeps(db, fakeClient(() => ({ kind: "error", message: "x" }))),
      failedId,
      "jon-snow",
    );
    const pendingId = await newRun(deps);

    const list = await listRuns(deps);
    expect(list).toHaveLength(3);
    const byId = Object.fromEntries(list.map((r) => [r.id, r]));
    expect(byId[completeId].status).toBe("complete");
    expect(byId[completeId].verdicts).toEqual([
      { judge: "judge-a", verdict: "JUSTIFIED" },
      { judge: "judge-b", verdict: "NOT JUSTIFIED" },
      { judge: "judge-c", verdict: "NOT JUSTIFIED" },
    ]);
    expect(byId[failedId].status).toBe("failed");
    expect(byId[failedId].verdicts).toBeNull();
    expect(byId[pendingId].status).toBe("running");
    expect(byId[pendingId].verdicts).toBeNull();
    const times = list.map((r) => r.createdAt);
    expect([...times].sort().reverse()).toEqual(times);
  });

  it("returns at most 50 runs", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    for (let i = 0; i < 52; i++) await newRun(deps);
    expect(await listRuns(deps)).toHaveLength(50);
  });
});

describe("continueRun: the run finishes without the page (SPEC 6.1)", () => {
  it("runs the 4 advocates, then the 3 judges, and the run is complete", async () => {
    const client = fakeClient(happyResponder());
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await continueRun(deps, id);
    const run = await getRun(deps, id);
    expect(run?.status).toBe("complete");
    expect(client.calls).toHaveLength(7);
  });

  it("starts nothing twice when the page already ran the advocates", async () => {
    const client = fakeClient(happyResponder());
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await runAdvocates(deps, id);
    await Promise.all([continueRun(deps, id), continueRun(deps, id)]);
    expect(client.calls).toHaveLength(7);
    expect((await getRun(deps, id))?.status).toBe("complete");
  });

  it("starts no judge when an advocate failed", async () => {
    const happy = happyResponder();
    const client = fakeClient((call, i) =>
      call.who === "jon-snow" ? ok("not json") : happy(call, i),
    );
    const deps = makeDeps(db, client);
    const id = await newRun(deps);
    await continueRun(deps, id);
    const run = await getRun(deps, id);
    expect(run?.status).toBe("failed");
    const judges = run?.agents.filter((a) => a.role === "judge") ?? [];
    expect(judges.every((j) => j.status !== "ok")).toBe(true);
    expect(client.calls.some((c) => c.who.startsWith("judge"))).toBe(false);
  });
});

describe("findActiveRun: one run at a time", () => {
  it("finds a run that is still going and none once it is complete", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    deps.clock.t = Date.now();
    const id = await newRun(deps);
    expect((await findActiveRun(deps))?.id).toBe(id);
    await continueRun(deps, id);
    expect(await findActiveRun(deps)).toBeNull();
  });

  it("ignores an unfinished run older than the window", async () => {
    const deps = makeDeps(db, fakeClient(happyResponder()));
    await newRun(deps);
    deps.clock.t = Date.now() + ACTIVE_RUN_WINDOW_MS + 60_000;
    expect(await findActiveRun(deps)).toBeNull();
  });
});
