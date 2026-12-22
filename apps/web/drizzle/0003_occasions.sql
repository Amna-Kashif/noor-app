CREATE TABLE "occasion_plans" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"occasion_key" text NOT NULL,
	"hijri_year" integer NOT NULL,
	"viewed_at" timestamp with time zone,
	"dismissed_at" timestamp with time zone,
	"saved" boolean DEFAULT false NOT NULL,
	"remind" boolean DEFAULT false NOT NULL,
	"checklist" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"note" text,
	CONSTRAINT "op_year" CHECK ("occasion_plans"."hijri_year" between 1300 and 1700)
);
--> statement-breakpoint
ALTER TABLE "preferences" ADD COLUMN "calendar_convention" text DEFAULT 'umalqura' NOT NULL;--> statement-breakpoint
ALTER TABLE "preferences" ADD COLUMN "occasion_popups" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "preferences" ADD COLUMN "occasion_lead_days" integer DEFAULT 3 NOT NULL;--> statement-breakpoint
ALTER TABLE "occasion_plans" ADD CONSTRAINT "occasion_plans_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "occasion_plans_uq" ON "occasion_plans" USING btree ("user_id","occasion_key","hijri_year");--> statement-breakpoint
ALTER TABLE "preferences" ADD CONSTRAINT "pref_cal_conv" CHECK ("preferences"."calendar_convention" in ('umalqura','civil'));--> statement-breakpoint
ALTER TABLE "preferences" ADD CONSTRAINT "pref_occ_lead" CHECK ("preferences"."occasion_lead_days" between 0 and 14);