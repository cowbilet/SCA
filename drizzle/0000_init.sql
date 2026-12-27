CREATE TYPE "public"."award_tiers" AS ENUM('bronze', 'silver', 'gold');--> statement-breakpoint
CREATE TYPE "public"."challenge" AS ENUM('challenge', 'service', 'relationships', 'community');--> statement-breakpoint
CREATE TYPE "public"."location" AS ENUM('NSW', 'VIC', 'WA', 'QLD', 'TAS', 'SA', 'NAT');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('student', 'mentor', 'assessor', 'admin');--> statement-breakpoint
CREATE TYPE "public"."application_states" AS ENUM('not started', 'withdrawn', 'pending mentor', 'rejected mentor', 'pending state assessor', 'rejected state assessor', 'pending national assessor', 'rejected national assessor', 'completed');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"userId" uuid NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "assessors" (
	"assessorId" uuid PRIMARY KEY NOT NULL,
	"award" text,
	"state" "location"
);
--> statement-breakpoint
CREATE TABLE "challenge_proposals" (
	"studentId" uuid NOT NULL,
	"award" "award_tiers" NOT NULL,
	"challenge" "challenge" NOT NULL,
	"description" text NOT NULL,
	"goal" text NOT NULL,
	"mentorId" uuid NOT NULL,
	"stateAssessorId" uuid,
	"nationalAssessorId" uuid,
	"mentorNote" text,
	"stateAssessorNote" text,
	"nationalAssessorNote" text,
	"accepted" boolean,
	"status" "application_states" NOT NULL,
	CONSTRAINT "challenge_proposals_pkey" PRIMARY KEY("studentId","award","challenge")
);
--> statement-breakpoint
CREATE TABLE "logs" (
	"logId" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"studentId" uuid NOT NULL,
	"award" "award_tiers" NOT NULL,
	"challenge" "challenge" NOT NULL,
	"date" timestamp with time zone NOT NULL,
	"description" text NOT NULL,
	"approved" boolean,
	"feedback" text,
	"evidence" text NOT NULL,
	"files" text[] DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"userId" uuid NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "student_challenge" (
	"mentorId" uuid NOT NULL,
	"stateAssessorId" uuid,
	"nationalAssessorId" uuid,
	"studentId" uuid NOT NULL,
	"award" "award_tiers" NOT NULL,
	"challenge" "challenge" NOT NULL,
	"status" "application_states" DEFAULT 'not started' NOT NULL,
	"accepted" boolean,
	"reflection" text,
	"mentorNote" text,
	"stateAssessorNote" text,
	"nationalAssessorNote" text,
	CONSTRAINT "student_challenge_pkey" PRIMARY KEY("studentId","award","challenge")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"userId" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"state" "location" NOT NULL,
	"role" "role" NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_userId_users_userId_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("userId") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_proposals" ADD CONSTRAINT "challenge_proposals_stateAssessorId_fkey" FOREIGN KEY ("stateAssessorId") REFERENCES "public"."assessors"("assessorId") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_proposals" ADD CONSTRAINT "challenge_proposals_nationalAssessorId_fkey" FOREIGN KEY ("nationalAssessorId") REFERENCES "public"."assessors"("assessorId") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_proposals" ADD CONSTRAINT "challenge_proposals_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "public"."users"("userId") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_proposals" ADD CONSTRAINT "challenge_proposals_student_challenge_fkey" FOREIGN KEY ("studentId","award","challenge") REFERENCES "public"."student_challenge"("studentId","award","challenge") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_studentId_award_challenge_fkey" FOREIGN KEY ("studentId","award","challenge") REFERENCES "public"."student_challenge"("studentId","award","challenge") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_userId_users_userId_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("userId") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_challenge" ADD CONSTRAINT "student_challenge_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "public"."users"("userId") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_challenge" ADD CONSTRAINT "student_challenge_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "public"."users"("userId") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_challenge" ADD CONSTRAINT "student_challenge_stateAssessorId_fkey" FOREIGN KEY ("stateAssessorId") REFERENCES "public"."assessors"("assessorId") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_challenge" ADD CONSTRAINT "student_challenge_nationalAssessorId_fkey" FOREIGN KEY ("nationalAssessorId") REFERENCES "public"."assessors"("assessorId") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "accounts" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "sessions" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verifications" USING btree ("identifier");