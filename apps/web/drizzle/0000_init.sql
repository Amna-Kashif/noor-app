CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "charity_logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"amount" real,
	"currency" text,
	"hours" real,
	"done" boolean DEFAULT true NOT NULL,
	CONSTRAINT "cl_kind" CHECK ("charity_logs"."kind" in ('sadaqah','good_deed','volunteer','intention')),
	CONSTRAINT "cl_amount" CHECK ("charity_logs"."amount" is null or "charity_logs"."amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "content_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"arabic" text,
	"reference" text NOT NULL,
	"grading" text,
	"locale" text DEFAULT 'en' NOT NULL,
	"source_id" uuid,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ci_kind" CHECK ("content_items"."kind" in ('reminder','hadith','article','tip','event','faq')),
	CONSTRAINT "ci_ref" CHECK (char_length("content_items"."reference") > 0)
);
--> statement-breakpoint
CREATE TABLE "content_sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"url" text,
	"license" text
);
--> statement-breakpoint
CREATE TABLE "daily_journals" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"day" date NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"mood" integer,
	CONSTRAINT "dj_mood" CHECK ("daily_journals"."mood" is null or "daily_journals"."mood" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "dhikr_sessions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"day" date NOT NULL,
	"phrase" text NOT NULL,
	"count" integer NOT NULL,
	"target" integer,
	CONSTRAINT "ds_count" CHECK ("dhikr_sessions"."count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "dua_favorites" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"dua_key" text NOT NULL,
	"collection" text
);
--> statement-breakpoint
CREATE TABLE "fasting_logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"day" date NOT NULL,
	"status" text NOT NULL,
	"kind" text DEFAULT 'ramadan' NOT NULL,
	"suhoor" boolean DEFAULT false NOT NULL,
	"iftar" boolean DEFAULT false NOT NULL,
	"note" text,
	CONSTRAINT "fl_status" CHECK ("fasting_logs"."status" in ('fasted','not_fasted','exempt')),
	CONSTRAINT "fl_kind" CHECK ("fasting_logs"."kind" in ('ramadan','qada','voluntary'))
);
--> statement-breakpoint
CREATE TABLE "khatam_plans" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"name" text NOT NULL,
	"start_date" date NOT NULL,
	"target_date" date NOT NULL,
	"total_units" integer DEFAULT 604 NOT NULL,
	"completed_units" integer DEFAULT 0 NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "kp_dates" CHECK ("khatam_plans"."target_date" > "khatam_plans"."start_date"),
	CONSTRAINT "kp_units" CHECK ("khatam_plans"."completed_units" between 0 and "khatam_plans"."total_units")
);
--> statement-breakpoint
CREATE TABLE "locations" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"label" text NOT NULL,
	"latitude" real NOT NULL,
	"longitude" real NOT NULL,
	"timezone" text NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL,
	CONSTRAINT "loc_lat" CHECK ("locations"."latitude" between -90 and 90),
	CONSTRAINT "loc_lng" CHECK ("locations"."longitude" between -180 and 180)
);
--> statement-breakpoint
CREATE TABLE "notification_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"kind" text NOT NULL,
	"channel" text NOT NULL,
	"status" text NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_preferences" (
	"user_id" text PRIMARY KEY NOT NULL,
	"prayer" boolean DEFAULT true NOT NULL,
	"prayer_lead_minutes" integer DEFAULT 0 NOT NULL,
	"suhoor" boolean DEFAULT true NOT NULL,
	"suhoor_lead_minutes" integer DEFAULT 30 NOT NULL,
	"iftar" boolean DEFAULT true NOT NULL,
	"iftar_lead_minutes" integer DEFAULT 10 NOT NULL,
	"quran" boolean DEFAULT false NOT NULL,
	"worship" boolean DEFAULT false NOT NULL,
	"last_ten_nights" boolean DEFAULT true NOT NULL,
	"custom" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "np_lead" CHECK ("notification_preferences"."prayer_lead_minutes" between 0 and 120)
);
--> statement-breakpoint
CREATE TABLE "planner_tasks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"day" date NOT NULL,
	"title" text NOT NULL,
	"category" text DEFAULT 'general' NOT NULL,
	"done" boolean DEFAULT false NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"due_time" text,
	"recurrence" text DEFAULT 'none' NOT NULL,
	CONSTRAINT "pt_title" CHECK (char_length("planner_tasks"."title") between 1 and 200),
	CONSTRAINT "pt_rec" CHECK ("planner_tasks"."recurrence" in ('none','daily','weekly'))
);
--> statement-breakpoint
CREATE TABLE "prayer_logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"day" date NOT NULL,
	"prayer" text NOT NULL,
	"status" text DEFAULT 'on_time' NOT NULL,
	CONSTRAINT "pl_prayer" CHECK ("prayer_logs"."prayer" in ('fajr','dhuhr','asr','maghrib','isha')),
	CONSTRAINT "pl_status" CHECK ("prayer_logs"."status" in ('on_time','late','missed','qada'))
);
--> statement-breakpoint
CREATE TABLE "prayer_settings" (
	"user_id" text PRIMARY KEY NOT NULL,
	"method" text DEFAULT 'MuslimWorldLeague' NOT NULL,
	"madhab" text DEFAULT 'shafi' NOT NULL,
	"high_latitude_rule" text DEFAULT 'auto' NOT NULL,
	"adjustments" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ps_madhab" CHECK ("prayer_settings"."madhab" in ('shafi','hanafi')),
	CONSTRAINT "ps_hl" CHECK ("prayer_settings"."high_latitude_rule" in ('auto','MiddleOfTheNight','SeventhOfTheNight','TwilightAngle'))
);
--> statement-breakpoint
CREATE TABLE "preferences" (
	"user_id" text PRIMARY KEY NOT NULL,
	"language" text DEFAULT 'en' NOT NULL,
	"theme" text DEFAULT 'system' NOT NULL,
	"font_scale" real DEFAULT 1 NOT NULL,
	"reduce_motion" boolean DEFAULT false NOT NULL,
	"hijri_adjustment" integer DEFAULT 0 NOT NULL,
	"sync_enabled" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pref_lang" CHECK ("preferences"."language" in ('en','ur','ar')),
	CONSTRAINT "pref_theme" CHECK ("preferences"."theme" in ('light','dark','system')),
	CONSTRAINT "pref_hijri_adj" CHECK ("preferences"."hijri_adjustment" between -2 and 2)
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"display_name" text,
	"country" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "push_tokens" (
	"token" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"platform" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quran_bookmarks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"surah" integer NOT NULL,
	"ayah" integer NOT NULL,
	"note" text,
	CONSTRAINT "qb_range" CHECK ("quran_bookmarks"."surah" between 1 and 114 and "quran_bookmarks"."ayah" >= 1)
);
--> statement-breakpoint
CREATE TABLE "quran_reading_progress" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"day" date NOT NULL,
	"ayahs_read" integer DEFAULT 0 NOT NULL,
	"last_surah" integer,
	"last_ayah" integer,
	CONSTRAINT "qrp_nonneg" CHECK ("quran_reading_progress"."ayahs_read" >= 0)
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"role" text DEFAULT 'user' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "user_content_bookmarks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"content_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "worship_goals" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"target" real NOT NULL,
	"unit" text DEFAULT 'count' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "wg_target" CHECK ("worship_goals"."target" > 0)
);
--> statement-breakpoint
CREATE TABLE "zakat_calculations" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"label" text NOT NULL,
	"currency" text NOT NULL,
	"inputs" jsonb NOT NULL,
	"assumptions" jsonb NOT NULL,
	"result" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "charity_logs" ADD CONSTRAINT "charity_logs_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_items" ADD CONSTRAINT "content_items_source_id_content_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."content_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_journals" ADD CONSTRAINT "daily_journals_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dhikr_sessions" ADD CONSTRAINT "dhikr_sessions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dua_favorites" ADD CONSTRAINT "dua_favorites_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fasting_logs" ADD CONSTRAINT "fasting_logs_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "khatam_plans" ADD CONSTRAINT "khatam_plans_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "locations" ADD CONSTRAINT "locations_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_logs" ADD CONSTRAINT "notification_logs_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "planner_tasks" ADD CONSTRAINT "planner_tasks_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prayer_logs" ADD CONSTRAINT "prayer_logs_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prayer_settings" ADD CONSTRAINT "prayer_settings_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "preferences" ADD CONSTRAINT "preferences_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_tokens" ADD CONSTRAINT "push_tokens_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quran_bookmarks" ADD CONSTRAINT "quran_bookmarks_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quran_reading_progress" ADD CONSTRAINT "quran_reading_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_content_bookmarks" ADD CONSTRAINT "user_content_bookmarks_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "worship_goals" ADD CONSTRAINT "worship_goals_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zakat_calculations" ADD CONSTRAINT "zakat_calculations_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_user_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "charity_user_day_idx" ON "charity_logs" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "content_kind_idx" ON "content_items" USING btree ("kind","published");--> statement-breakpoint
CREATE UNIQUE INDEX "daily_journals_uq" ON "daily_journals" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "dhikr_user_day_idx" ON "dhikr_sessions" USING btree ("user_id","day");--> statement-breakpoint
CREATE UNIQUE INDEX "dua_fav_uq" ON "dua_favorites" USING btree ("user_id","dua_key");--> statement-breakpoint
CREATE UNIQUE INDEX "fasting_logs_uq" ON "fasting_logs" USING btree ("user_id","day","kind");--> statement-breakpoint
CREATE INDEX "khatam_user_idx" ON "khatam_plans" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "locations_user_idx" ON "locations" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "nl_user_idx" ON "notification_logs" USING btree ("user_id","sent_at");--> statement-breakpoint
CREATE INDEX "planner_tasks_user_day_idx" ON "planner_tasks" USING btree ("user_id","day");--> statement-breakpoint
CREATE UNIQUE INDEX "prayer_logs_uq" ON "prayer_logs" USING btree ("user_id","day","prayer");--> statement-breakpoint
CREATE INDEX "push_user_idx" ON "push_tokens" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "quran_bookmarks_uq" ON "quran_bookmarks" USING btree ("user_id","surah","ayah");--> statement-breakpoint
CREATE UNIQUE INDEX "qrp_uq" ON "quran_reading_progress" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "session_user_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ucb_uq" ON "user_content_bookmarks" USING btree ("user_id","content_id");--> statement-breakpoint
CREATE INDEX "worship_goals_user_idx" ON "worship_goals" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "zakat_user_idx" ON "zakat_calculations" USING btree ("user_id");