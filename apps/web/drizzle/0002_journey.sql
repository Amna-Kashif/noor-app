CREATE TABLE "habit_goals" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"preset_key" text,
	"title" text NOT NULL,
	"frequency" text DEFAULT 'daily' NOT NULL,
	"target" integer DEFAULT 1 NOT NULL,
	"unit" text DEFAULT 'times' NOT NULL,
	"reminder_time" text,
	"active" boolean DEFAULT true NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "hg_freq" CHECK ("habit_goals"."frequency" in ('daily','weekly','monthly')),
	CONSTRAINT "hg_target" CHECK ("habit_goals"."target" between 1 and 10000)
);
--> statement-breakpoint
CREATE TABLE "habit_logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"goal_id" uuid NOT NULL,
	"day" date NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"note" text,
	CONSTRAINT "hl_count" CHECK ("habit_logs"."count" between 0 and 100000)
);
--> statement-breakpoint
CREATE TABLE "journal_entries" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"body" text NOT NULL,
	CONSTRAINT "je_kind" CHECK ("journal_entries"."kind" in ('reflection','gratitude','dua','goal'))
);
--> statement-breakpoint
CREATE TABLE "learning_items" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"kind" text NOT NULL,
	"item_key" text NOT NULL,
	"status" text DEFAULT 'learning' NOT NULL,
	"box" integer DEFAULT 0 NOT NULL,
	"due_date" date,
	"learned_at" timestamp with time zone,
	"last_reviewed_at" timestamp with time zone,
	"correct" integer DEFAULT 0 NOT NULL,
	"wrong" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "li_kind" CHECK ("learning_items"."kind" in ('tafseer','name','prophet','dua','ayah','hadith','story')),
	CONSTRAINT "li_status" CHECK ("learning_items"."status" in ('learning','learned')),
	CONSTRAINT "li_box" CHECK ("learning_items"."box" between 0 and 5)
);
--> statement-breakpoint
CREATE TABLE "quiz_attempts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"score" integer NOT NULL,
	"total" integer NOT NULL,
	CONSTRAINT "qa_score" CHECK ("quiz_attempts"."score" >= 0 and "quiz_attempts"."total" >= 1 and "quiz_attempts"."score" <= "quiz_attempts"."total")
);
--> statement-breakpoint
ALTER TABLE "preferences" DROP CONSTRAINT "pref_lang";--> statement-breakpoint
ALTER TABLE "preferences" ADD COLUMN "onboarded" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "preferences" ADD COLUMN "interests" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "habit_goals" ADD CONSTRAINT "habit_goals_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habit_logs" ADD CONSTRAINT "habit_logs_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_items" ADD CONSTRAINT "learning_items_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "habit_goals_user_idx" ON "habit_goals" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "habit_logs_uq" ON "habit_logs" USING btree ("user_id","goal_id","day");--> statement-breakpoint
CREATE INDEX "habit_logs_day_idx" ON "habit_logs" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "journal_entries_user_idx" ON "journal_entries" USING btree ("user_id","day");--> statement-breakpoint
CREATE UNIQUE INDEX "learning_items_uq" ON "learning_items" USING btree ("user_id","kind","item_key");--> statement-breakpoint
CREATE INDEX "learning_items_due_idx" ON "learning_items" USING btree ("user_id","due_date");--> statement-breakpoint
CREATE INDEX "quiz_attempts_user_idx" ON "quiz_attempts" USING btree ("user_id","day");--> statement-breakpoint
ALTER TABLE "preferences" ADD CONSTRAINT "pref_lang" CHECK ("preferences"."language" in ('en','ur','ar','ur-Latn'));