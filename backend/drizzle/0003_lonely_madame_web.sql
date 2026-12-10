CREATE TABLE "savings_plan_cells" (
	"number" integer PRIMARY KEY NOT NULL,
	"amount_cents" bigint NOT NULL,
	"date" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "savings_plan_number" CHECK ("savings_plan_cells"."number" BETWEEN 1 AND 100),
	CONSTRAINT "savings_plan_amount" CHECK ("savings_plan_cells"."amount_cents" = "savings_plan_cells"."number"::bigint * 100)
);
