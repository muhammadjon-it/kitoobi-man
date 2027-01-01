// What the backend answers, taken from its own methods, so both sides always agree. Only types cross over.
import type { AdminsController } from "@api/accounts/admins.controller";
import type { MeController } from "@api/accounts/me.controller";
import type { CatalogueController } from "@api/catalog/catalogue.controller";
import type { OwnerBooksController } from "@api/catalog/owner-books.controller";
import type { ReadingController } from "@api/reading/reading.controller";
import type { OutboxController } from "@api/ports/outbox.controller";

/** JSON has no dates: they arrive as text. */
type Json<T> = T extends Date ? string : T extends object ? { [K in keyof T]: Json<T[K]> } : T;
type Answer<Method extends (...args: never[]) => unknown> = Json<Awaited<ReturnType<Method>>>;

export type Me = Answer<MeController["me"]>;
export type MainPage = Answer<CatalogueController["mainPage"]>;
export type Dictionaries = Answer<CatalogueController["lists"]>;
export type Found = Answer<CatalogueController["search"]>;
export type Card = Found["books"][number];
export type BookPage = Answer<CatalogueController["page"]>;
export type OwnerBooks = Answer<OwnerBooksController["list"]>;
export type OwnerBook = Answer<OwnerBooksController["one"]>;
export type Chapters = Answer<OwnerBooksController["readChapters"]>;
export type FileLimit = Answer<OwnerBooksController["fileLimit"]>;
export type Uploaded = Answer<OwnerBooksController["upload"]>;
export type Reading = Answer<ReadingController["open"]>;
export type MyBooks = Answer<ReadingController["mine"]>;
export type Admins = Answer<AdminsController["list"]>;
export type Requests = Answer<AdminsController["waiting"]>;
export type Outbox = Answer<OutboxController["list"]>;
