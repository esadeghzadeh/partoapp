CREATE TYPE "public"."booking_status" AS ENUM('confirmed', 'cancelled', 'completed', 'rescheduled');--> statement-breakpoint
CREATE TYPE "public"."consultation_status" AS ENUM('scheduled', 'in_progress', 'completed', 'cancelled', 'no_show');--> statement-breakpoint
CREATE TYPE "public"."consultation_type" AS ENUM('video', 'audio', 'text', 'home_visit');--> statement-breakpoint
CREATE TYPE "public"."milestone_type" AS ENUM('consultation_completed', 'session_streak', 'mood_improvement', 'goal_achievement', 'exercise_completed', 'journal_entry', 'first_session', 'weekly_checkin', 'monthly_progress');--> statement-breakpoint
CREATE TYPE "public"."specialty" AS ENUM('clinical_psychology', 'counseling_psychology', 'cognitive_behavioral_therapy', 'family_therapy', 'child_psychology', 'adolescent_psychology', 'adult_psychology', 'couples_therapy', 'trauma_therapy', 'anxiety_disorders', 'depression_therapy', 'addiction_counseling', 'group_therapy', 'psychoanalysis');--> statement-breakpoint
CREATE TYPE "public"."user_type" AS ENUM('client', 'consultant');--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"consultant_id" varchar NOT NULL,
	"consultation_type" varchar NOT NULL,
	"date" varchar NOT NULL,
	"time_slot" varchar NOT NULL,
	"price" integer NOT NULL,
	"status" "booking_status" DEFAULT 'confirmed',
	"payment_status" varchar DEFAULT 'pending',
	"payment_intent_id" varchar,
	"cancelled_reason" text,
	"rescheduled_from_id" varchar,
	"call_started_at" timestamp,
	"call_ended_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consultant_applications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"first_name" varchar NOT NULL,
	"last_name" varchar NOT NULL,
	"national_id" varchar NOT NULL,
	"birth_date" varchar NOT NULL,
	"phone_number" varchar NOT NULL,
	"home_phone" varchar,
	"office_phone" varchar,
	"email" varchar NOT NULL,
	"home_address" text,
	"office_address" text,
	"biography" text,
	"national_id_card_url" varchar,
	"birth_certificate_url" varchar,
	"identity_documents" text[],
	"field" varchar NOT NULL,
	"last_degree" varchar NOT NULL,
	"graduation_year" varchar NOT NULL,
	"university" varchar NOT NULL,
	"education_documents_urls" text[],
	"additional_certificates" jsonb,
	"certificates" text[],
	"education_documents" text[],
	"psychology_org_member" boolean DEFAULT false,
	"psychology_org_number" varchar,
	"work_experience_years" varchar NOT NULL,
	"work_description" text,
	"specialties" text[] NOT NULL,
	"specialization" varchar,
	"degree" varchar,
	"work_experience" varchar,
	"license_number" varchar,
	"bio" text,
	"profile_image" varchar(500),
	"status" varchar DEFAULT 'pending',
	"submission_date" timestamp DEFAULT now(),
	"review_date" timestamp,
	"review_notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consultant_reviews" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"consultant_id" varchar NOT NULL,
	"booking_id" varchar,
	"rating" integer NOT NULL,
	"comment" text,
	"date" varchar NOT NULL,
	"client_name" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consultant_slots" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"consultant_id" varchar NOT NULL,
	"date" varchar NOT NULL,
	"time_slot" varchar NOT NULL,
	"is_available" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "consultations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"patient_id" varchar NOT NULL,
	"doctor_id" varchar NOT NULL,
	"type" "consultation_type" NOT NULL,
	"status" "consultation_status" DEFAULT 'scheduled',
	"scheduled_at" timestamp NOT NULL,
	"started_at" timestamp,
	"ended_at" timestamp,
	"concerns" text,
	"assessment" text,
	"recommendations" text,
	"notes" text,
	"fee" numeric(10, 0) NOT NULL,
	"payment_status" varchar DEFAULT 'pending',
	"rating" integer,
	"review" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "doctors" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar,
	"first_name" varchar NOT NULL,
	"last_name" varchar NOT NULL,
	"phone_number" varchar,
	"email" varchar,
	"specialty" "specialty" NOT NULL,
	"sub_specialty" varchar,
	"license_number" varchar NOT NULL,
	"years_of_experience" integer NOT NULL,
	"education" text,
	"university" varchar,
	"degree" varchar,
	"certifications" text,
	"languages" text DEFAULT 'persian,english',
	"consultation_fee" numeric(10, 0) NOT NULL,
	"rating" numeric(3, 2) DEFAULT '0.00',
	"total_reviews" integer DEFAULT 0,
	"total_sessions" integer DEFAULT 0,
	"response_time" varchar DEFAULT '2.4 ساعت',
	"success_rate" varchar DEFAULT '94%',
	"is_available" boolean DEFAULT true,
	"is_active" boolean DEFAULT true,
	"available_hours" jsonb,
	"working_hours" jsonb,
	"profile_image_url" varchar,
	"bio" text,
	"specialties" text[],
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "doctors_license_number_unique" UNIQUE("license_number")
);
--> statement-breakpoint
CREATE TABLE "journal_entries" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"title" varchar,
	"content" text NOT NULL,
	"mood" varchar,
	"is_private" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"consultation_id" varchar NOT NULL,
	"sender_id" varchar NOT NULL,
	"content" text NOT NULL,
	"message_type" varchar DEFAULT 'text',
	"attachment_url" varchar,
	"is_read" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "milestones" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"type" "milestone_type" NOT NULL,
	"required_value" integer NOT NULL,
	"points" integer DEFAULT 10,
	"icon" varchar DEFAULT '🏆',
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mood_entries" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"mood_score" numeric(3, 1) NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "otp_codes" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone_number" varchar NOT NULL,
	"code" varchar NOT NULL,
	"expires_at" timestamp NOT NULL,
	"is_used" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "pricing_settings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"video_price" integer,
	"audio_price" integer,
	"text_price" integer,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "resources" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"category" varchar,
	"content_type" varchar,
	"url" varchar,
	"thumbnail_url" varchar,
	"duration" integer,
	"tags" text,
	"is_public" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"sid" varchar PRIMARY KEY NOT NULL,
	"sess" jsonb NOT NULL,
	"expire" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "system_settings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"video_pricing" integer DEFAULT 500000,
	"audio_pricing" integer DEFAULT 400000,
	"text_pricing" integer DEFAULT 300000,
	"system_commission" integer DEFAULT 15,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "user_milestones" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"milestone_id" varchar NOT NULL,
	"unlocked_at" timestamp DEFAULT now(),
	"is_viewed" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "user_progress" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"total_sessions" integer DEFAULT 0,
	"current_streak" integer DEFAULT 0,
	"longest_streak" integer DEFAULT 0,
	"mood_score" numeric(3, 1) DEFAULT '5.0',
	"last_mood_update" timestamp,
	"goals_completed" integer DEFAULT 0,
	"journal_entries" integer DEFAULT 0,
	"exercises_completed" integer DEFAULT 0,
	"total_points" integer DEFAULT 0,
	"level" integer DEFAULT 1,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone_number" varchar NOT NULL,
	"email" varchar,
	"first_name" varchar,
	"last_name" varchar,
	"profile_image_url" varchar,
	"user_type" "user_type" DEFAULT 'client' NOT NULL,
	"phone" varchar,
	"date_of_birth" timestamp,
	"gender" varchar(10),
	"address" text,
	"emergency_contact" varchar,
	"mental_health_history" text,
	"current_concerns" text,
	"previous_therapy" text,
	"is_verified" boolean DEFAULT false,
	"is_approved" boolean DEFAULT false,
	"approval_status" varchar DEFAULT 'pending',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_phone_number_unique" UNIQUE("phone_number"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_client_id_users_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_consultant_id_users_id_fk" FOREIGN KEY ("consultant_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consultant_applications" ADD CONSTRAINT "consultant_applications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consultant_reviews" ADD CONSTRAINT "consultant_reviews_client_id_users_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consultant_reviews" ADD CONSTRAINT "consultant_reviews_consultant_id_users_id_fk" FOREIGN KEY ("consultant_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consultant_reviews" ADD CONSTRAINT "consultant_reviews_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consultant_slots" ADD CONSTRAINT "consultant_slots_consultant_id_users_id_fk" FOREIGN KEY ("consultant_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consultations" ADD CONSTRAINT "consultations_patient_id_users_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consultations" ADD CONSTRAINT "consultations_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_consultation_id_consultations_id_fk" FOREIGN KEY ("consultation_id") REFERENCES "public"."consultations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mood_entries" ADD CONSTRAINT "mood_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_milestones" ADD CONSTRAINT "user_milestones_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_milestones" ADD CONSTRAINT "user_milestones_milestone_id_milestones_id_fk" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestones"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "IDX_session_expire" ON "sessions" USING btree ("expire");