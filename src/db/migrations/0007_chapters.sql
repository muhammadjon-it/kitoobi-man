CREATE TABLE "chapter_sets" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "chapter_sets_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"version_id" integer NOT NULL,
	"status" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chapters" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "chapters_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"set_id" integer NOT NULL,
	"n" integer NOT NULL,
	"title" text NOT NULL,
	"start_page" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "book_versions" ADD COLUMN "chapters_state" text DEFAULT 'waiting' NOT NULL;--> statement-breakpoint
ALTER TABLE "chapter_sets" ADD CONSTRAINT "chapter_sets_version_id_book_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."book_versions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapters" ADD CONSTRAINT "chapters_set_id_chapter_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."chapter_sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "chapter_sets_one" ON "chapter_sets" USING btree ("version_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "chapters_n" ON "chapters" USING btree ("set_id","n");