CREATE TABLE "categories" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "categories_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name_tg" text NOT NULL,
	"name_ru" text NOT NULL,
	"name_en" text NOT NULL,
	"textbook" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subjects" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "subjects_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name_tg" text NOT NULL,
	"name_ru" text NOT NULL,
	"name_en" text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "categories_name_tg" ON "categories" USING btree (lower("name_tg"));--> statement-breakpoint
CREATE UNIQUE INDEX "categories_name_ru" ON "categories" USING btree (lower("name_ru"));--> statement-breakpoint
CREATE UNIQUE INDEX "categories_name_en" ON "categories" USING btree (lower("name_en"));--> statement-breakpoint
CREATE UNIQUE INDEX "subjects_name_tg" ON "subjects" USING btree (lower("name_tg"));--> statement-breakpoint
CREATE UNIQUE INDEX "subjects_name_ru" ON "subjects" USING btree (lower("name_ru"));--> statement-breakpoint
CREATE UNIQUE INDEX "subjects_name_en" ON "subjects" USING btree (lower("name_en"));