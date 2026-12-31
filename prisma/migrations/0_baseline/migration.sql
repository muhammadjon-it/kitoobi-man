CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE "sessions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "sessions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" integer NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE "users" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "users_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"role" text DEFAULT 'reader' NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"phone" text,
	"email" text,
	"password_hash" text NOT NULL,
	"birth_date" date NOT NULL,
	"lang" text DEFAULT 'tg' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_phone_unique" UNIQUE("phone"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);

ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "sessions_user" ON "sessions" USING btree ("user_id");
CREATE UNIQUE INDEX "users_one_owner" ON "users" USING btree ("role") WHERE "users"."role" = 'owner';
CREATE TABLE "login_attempts" (
	"identifier_hash" text PRIMARY KEY NOT NULL,
	"fails" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone
);

CREATE TABLE "recovery_requests" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "recovery_requests_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"identifier_hash" text NOT NULL,
	"kind" text NOT NULL,
	"user_id" integer,
	"secret_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"tries" integer DEFAULT 0 NOT NULL,
	"day" date NOT NULL
);

ALTER TABLE "recovery_requests" ADD CONSTRAINT "recovery_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "recovery_identifier" ON "recovery_requests" USING btree ("identifier_hash","day");
CREATE INDEX "recovery_secret" ON "recovery_requests" USING btree ("secret_hash");
CREATE TABLE "categories" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "categories_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name_tg" text NOT NULL,
	"name_ru" text NOT NULL,
	"name_en" text NOT NULL,
	"textbook" boolean DEFAULT false NOT NULL
);

CREATE TABLE "subjects" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "subjects_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name_tg" text NOT NULL,
	"name_ru" text NOT NULL,
	"name_en" text NOT NULL
);

CREATE UNIQUE INDEX "categories_name_tg" ON "categories" USING btree (lower("name_tg"));
CREATE UNIQUE INDEX "categories_name_ru" ON "categories" USING btree (lower("name_ru"));
CREATE UNIQUE INDEX "categories_name_en" ON "categories" USING btree (lower("name_en"));
CREATE UNIQUE INDEX "subjects_name_tg" ON "subjects" USING btree (lower("name_tg"));
CREATE UNIQUE INDEX "subjects_name_ru" ON "subjects" USING btree (lower("name_ru"));
CREATE UNIQUE INDEX "subjects_name_en" ON "subjects" USING btree (lower("name_en"));
-- First values, as in the design. The owner adds and renames the rest on the site.
INSERT INTO categories (name_tg, name_ru, name_en, textbook) VALUES
  ('Китоби дарсӣ', 'Учебник', 'Textbook', true),
  ('Адабиёт', 'Литература', 'Literature', false);

INSERT INTO subjects (name_tg, name_ru, name_en) VALUES
  ('Математика', 'Математика', 'Mathematics'),
  ('Забони тоҷикӣ', 'Таджикский язык', 'Tajik language'),
  ('Мусиқӣ', 'Музыка', 'Music'),
  ('Санъат', 'Искусство', 'Art');

CREATE TABLE "book_versions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "book_versions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"book_id" integer NOT NULL,
	"n" integer NOT NULL,
	"file_key" text NOT NULL,
	"cover_key" text NOT NULL,
	"pages" integer NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"confirmed_at" timestamp with time zone
);

CREATE TABLE "books" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "books_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text NOT NULL,
	"author" text NOT NULL,
	"year" integer NOT NULL,
	"category_id" integer NOT NULL,
	"lang" text NOT NULL,
	"age" integer NOT NULL,
	"is_textbook" boolean DEFAULT false NOT NULL,
	"grade" integer,
	"subject_id" integer,
	"status" text DEFAULT 'draft' NOT NULL,
	"has_permission" boolean DEFAULT false NOT NULL,
	"current_version_id" integer,
	"search_text" text NOT NULL,
	"dedupe_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "book_versions" ADD CONSTRAINT "book_versions_book_id_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."books"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "books" ADD CONSTRAINT "books_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "books" ADD CONSTRAINT "books_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE no action ON UPDATE no action;
CREATE UNIQUE INDEX "book_versions_n" ON "book_versions" USING btree ("book_id","n");
CREATE UNIQUE INDEX "books_dedupe" ON "books" USING btree ("dedupe_key");
CREATE INDEX "books_search" ON "books" USING gin ("search_text" gin_trgm_ops);
CREATE TABLE "chapter_sets" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "chapter_sets_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"version_id" integer NOT NULL,
	"status" text NOT NULL
);

CREATE TABLE "chapters" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "chapters_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"set_id" integer NOT NULL,
	"n" integer NOT NULL,
	"title" text NOT NULL,
	"start_page" integer NOT NULL
);

ALTER TABLE "book_versions" ADD COLUMN "chapters_state" text DEFAULT 'waiting' NOT NULL;
ALTER TABLE "chapter_sets" ADD CONSTRAINT "chapter_sets_version_id_book_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."book_versions"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "chapters" ADD CONSTRAINT "chapters_set_id_chapter_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."chapter_sets"("id") ON DELETE cascade ON UPDATE no action;
CREATE UNIQUE INDEX "chapter_sets_one" ON "chapter_sets" USING btree ("version_id","status");
CREATE UNIQUE INDEX "chapters_n" ON "chapters" USING btree ("set_id","n");
-- The order of the Tajik alphabet. The ready-made one mixes ё with е and ӣ with и.
CREATE COLLATION tajik (
  provider = icu,
  locale = 'tg',
  rules = '&г<ғ<<<Ғ &е<ё<<<Ё &и<ӣ<<<Ӣ &к<қ<<<Қ &у<ӯ<<<Ӯ &х<ҳ<<<Ҳ &ч<ҷ<<<Ҷ'
);

CREATE TABLE "birth_change_requests" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "birth_change_requests_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" integer NOT NULL,
	"old_date" date NOT NULL,
	"new_date" date NOT NULL,
	"reason" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"answer" text,
	"decided_by" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "birth_change_requests" ADD CONSTRAINT "birth_change_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "birth_change_requests" ADD CONSTRAINT "birth_change_requests_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
CREATE UNIQUE INDEX "birth_requests_one_open" ON "birth_change_requests" USING btree ("user_id") WHERE "birth_change_requests"."status" in ('pending', 'approved');
