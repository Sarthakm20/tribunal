import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { runs } from "../../db/schema";
import type { Db } from "../../db/queries";
import { UserFacingError } from "../errors";
import {
  errorResponse,
  handleCreateRun,
  handleGetRun,
  handleRunAgent,
  MAX_BODY_CHARACTERS,
  RUN_ALREADY_GOING,
} from "./api";
import {
  CHARGE_SHEET,
  fakeClient,
  happyResponder,
  makeDeps,
  makeTestDb,
} from "./test-helpers";

let db: Db;
beforeAll(async () => {
  db = await makeTestDb();
});
beforeEach(async () => {
  await db.delete(runs);
});

const deps = () => makeDeps(db, fakeClient(happyResponder()));
const body = (chargeSheet: string, version: unknown = "one-model") =>
  JSON.stringify({ chargeSheet, version });

async function created(): Promise<string> {
  const res = await handleCreateRun(deps, body(CHARGE_SHEET));
  return (res.body as { id: string }).id;
}

describe("POST /api/runs", () => {
  it("409, and no new run, while another run is still going", async () => {
    const first = await created();
    const res = await handleCreateRun(deps, body(CHARGE_SHEET));
    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      errors: [RUN_ALREADY_GOING],
      activeRunId: first,
    });
    expect(await db.select().from(runs)).toHaveLength(1);
  });

  it("201 with the run id for a valid sheet", async () => {
    const res = await handleCreateRun(deps, body(CHARGE_SHEET));
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.stringMatching(/^[0-9a-f-]{36}$/) });
  });

  it("400 with every error, and no run, for an invalid sheet", async () => {
    const res = await handleCreateRun(deps, body("# Charge sheet\n"));
    expect(res.status).toBe(400);
    const errors = (res.body as { errors: string[] }).errors;
    expect(errors.length).toBeGreaterThan(3);
    expect(errors).toContain("Missing section: Question");
    expect(await db.select().from(runs)).toHaveLength(0);
  });

  it("201 for version 2 and stores it (FR-2.9)", async () => {
    const res = await handleCreateRun(deps, body(CHARGE_SHEET, "seven-models"));
    expect(res.status).toBe(201);
    const [run] = await db.select().from(runs);
    expect(run.version).toBe("seven-models");
  });

  it("400 and no run for a missing or unknown version (FR-2.9)", async () => {
    const raws = [
      JSON.stringify({ chargeSheet: CHARGE_SHEET }),
      body(CHARGE_SHEET, "three-models"),
      body(CHARGE_SHEET, ""),
      body(CHARGE_SHEET, null),
      body(CHARGE_SHEET, 2),
      body(CHARGE_SHEET, "toString"),
    ];
    for (const raw of raws) {
      const res = await handleCreateRun(deps, raw);
      expect(res.status).toBe(400);
      expect((res.body as { errors: string[] }).errors).toEqual([
        'The request must name a version: "one-model" or "seven-models"',
      ]);
    }
    expect(await db.select().from(runs)).toHaveLength(0);
  });

  it("400 for a body that is too long", async () => {
    const res = await handleCreateRun(
      deps,
      body("x".repeat(MAX_BODY_CHARACTERS)),
    );
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      errors: ["The request is longer than 50,000 characters"],
    });
    expect(await db.select().from(runs)).toHaveLength(0);
  });

  it("400 for a body that is not the expected JSON", async () => {
    for (const raw of ["", "not json", "[]", '{"text":"x"}', '{"chargeSheet":5}']) {
      const res = await handleCreateRun(deps, raw);
      expect(res.status).toBe(400);
      expect((res.body as { errors: string[] }).errors).toHaveLength(1);
    }
  });
});

describe("POST /api/runs/[id]/agents/[key]", () => {
  it("200 with the agent state", async () => {
    const id = await created();
    const res = await handleRunAgent(deps, id, "jon-snow");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ agent: { key: "jon-snow", status: "ok" } });
    expect(JSON.stringify(res.body)).not.toContain('"prompt"');
  });

  it("404 for an unknown run, a malformed id or an unknown agent", async () => {
    const id = await created();
    expect(
      (await handleRunAgent(deps, "00000000-0000-4000-8000-000000000000", "jon-snow")).status,
    ).toBe(404);
    expect((await handleRunAgent(deps, "nope", "jon-snow")).status).toBe(404);
    expect((await handleRunAgent(deps, id, "judge-d")).status).toBe(404);
  });

  it("409 for a judge while any advocate is not ok (FR-2.5)", async () => {
    const id = await created();
    await handleRunAgent(deps, id, "jon-snow");
    for (const key of ["judge-a", "judge-b", "judge-c"]) {
      const res = await handleRunAgent(deps, id, key);
      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty("error");
    }
  });
});

describe("GET /api/runs/[id]", () => {
  it("404 for an unknown or malformed id", async () => {
    expect(
      (await handleGetRun(deps, "00000000-0000-4000-8000-000000000000", false)).status,
    ).toBe(404);
    expect((await handleGetRun(deps, "../etc", false)).status).toBe(404);
  });

  it("leaves out prompts and raw output unless detail is asked for", async () => {
    const id = await created();
    await handleRunAgent(deps, id, "jon-snow");
    const light = await handleGetRun(deps, id, false);
    expect(light.status).toBe(200);
    expect(JSON.stringify(light.body)).not.toContain('"prompt"');
    expect(JSON.stringify(light.body)).not.toContain('"rawOutput"');
    const full = await handleGetRun(deps, id, true);
    expect(JSON.stringify(full.body)).toContain('"prompt"');
    expect(JSON.stringify(full.body)).toContain('"rawOutput"');
  });
});

describe("errors", () => {
  it("a missing database is reported in plain words", async () => {
    const res = await handleGetRun(
      () => {
        throw new UserFacingError("The server has no database configured.");
      },
      "00000000-0000-4000-8000-000000000000",
      false,
    );
    expect(res).toEqual({
      status: 500,
      body: { error: "The server has no database configured." },
    });
  });

  it("an unexpected error gives a plain message and no stack trace", () => {
    const res = errorResponse(new Error("password=hunter2 at C:\\secret\\file.ts:12"));
    expect(res.status).toBe(500);
    const text = JSON.stringify(res.body);
    expect(text).not.toContain("hunter2");
    expect(text).not.toContain("file.ts");
    expect(text).not.toContain(" at ");
  });
});
