import { Controller, Get, Headers, Param, Query, Res } from "@nestjs/common";
import type { Response } from "express";
import { createHash } from "node:crypto";
import type { SessionUser } from "@/shared/roles";
import { Needs } from "../common/access.guard";
import { AppError } from "../common/errors";
import { Me } from "../common/request";
import { fileStore } from "../files/file-store";
import { AccessService } from "./access.service";
import { BooksService } from "./books.service";
import { CatalogueService, type Filters } from "./catalogue.service";
import { DictionariesService } from "./dictionaries.service";

const ON_MAIN = 5;
const FILTERS = ["q", "category", "grade", "subject", "lang", "age"] as const;

@Controller("api")
export class CatalogueController {
  constructor(
    private readonly catalogue: CatalogueService,
    private readonly dictionaries: DictionariesService,
    private readonly books: BooksService,
    private readonly access: AccessService,
  ) {}

  /** The only books a guest sees: the shelf and the first ones of the lowest class (018-D4). */
  @Get("main-page")
  async mainPage() {
    const [shelf, grade, empty] = await Promise.all([this.catalogue.shelf(), this.catalogue.firstGrade(), this.catalogue.empty()]);
    const { books } = await this.catalogue.search(null, { grade: String(grade) });
    return { shelf, grade, empty, books: books.slice(0, ON_MAIN) };
  }

  @Get("dictionaries")
  @Needs("user")
  lists() {
    return this.dictionaries.list();
  }

  @Get("books")
  @Needs("user")
  search(@Me() viewer: SessionUser, @Query() query: Record<string, unknown>) {
    // The same name twice comes as a list; the first one counts.
    const filters = Object.fromEntries(FILTERS.map((name) => [name, [query[name]].flat()[0]])) as Filters;
    return this.catalogue.search(viewer, filters);
  }

  @Get("books/:id")
  @Needs("user")
  page(@Me() viewer: SessionUser, @Param("id") id: string) {
    return this.catalogue.page(viewer, Number(id));
  }

  /** The cover of a published book is for everyone; a draft or hidden book only for the owner (001-AC51). */
  @Get("books/:id/cover")
  async cover(@Me() viewer: SessionUser | null, @Param("id") id: string, @Headers("if-none-match") known: string | undefined, @Res() response: Response) {
    await this.access.requireKnown(viewer, Number(id));
    const book = await this.books.find(Number(id));
    if (!book) throw new AppError("not_found");
    // Each version has its own cover, so a browser may keep one but asks whether it is still the same (001-AC40).
    const etag = `"${createHash("sha256").update(book.coverKey).digest("base64url")}"`;
    response.set({ "cache-control": "private, no-cache", etag });
    if (known === etag) return void response.status(304).end();
    response.set("content-type", "image/webp").send(await fileStore().readAll(book.coverKey));
  }
}
