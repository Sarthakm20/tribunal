CREATE TABLE "agent_results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"run_id" uuid NOT NULL,
	"agent_key" text NOT NULL,
	"role" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"model_requested" text,
	"model_used" text,
	"attempts" integer DEFAULT 0 NOT NULL,
	"busy_waits" integer DEFAULT 0 NOT NULL,
	"prompt" jsonb,
	"raw_output" text,
	"output" jsonb,
	"error" text,
	"started_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	CONSTRAINT "agent_results_run_id_agent_key_unique" UNIQUE("run_id","agent_key")
);
--> statement-breakpoint
CREATE TABLE "runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"case_id" text NOT NULL,
	"charge_sheet" text NOT NULL,
	"version" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "agent_results" ADD CONSTRAINT "agent_results_run_id_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."runs"("id") ON DELETE cascade ON UPDATE no action;