-- Reading (part 003): the pictures of the pages, the place of each reader and the books read to the end.
CREATE TABLE "book_pages" (
	"version_id" integer NOT NULL,
	"n" integer NOT NULL,
	"image_key" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	CONSTRAINT "book_pages_pkey" PRIMARY KEY ("version_id", "n"),
	CONSTRAINT "book_pages_version_id_fk" FOREIGN KEY ("version_id") REFERENCES "book_versions"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE "reading_positions" (
	"user_id" integer NOT NULL,
	"book_id" integer NOT NULL,
	"version_id" integer NOT NULL,
	"page" integer NOT NULL,
	"read_at" timestamptz(6) NOT NULL,
	CONSTRAINT "reading_positions_pkey" PRIMARY KEY ("user_id", "book_id"),
	CONSTRAINT "reading_positions_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "reading_positions_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "books"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "reading_positions_version_id_fk" FOREIGN KEY ("version_id") REFERENCES "book_versions"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
CREATE INDEX "reading_positions_last" ON "reading_positions" ("user_id", "read_at");

CREATE TABLE "book_finished" (
	"user_id" integer NOT NULL,
	"book_id" integer NOT NULL,
	"finished_at" timestamptz(6) NOT NULL,
	CONSTRAINT "book_finished_pkey" PRIMARY KEY ("user_id", "book_id"),
	CONSTRAINT "book_finished_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "book_finished_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "books"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
