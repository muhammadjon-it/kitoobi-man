CREATE TABLE "login_attempts" (
	"identifier_hash" text PRIMARY KEY NOT NULL,
	"fails" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone
);
