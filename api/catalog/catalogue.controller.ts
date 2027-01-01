import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import type { Response } from "express";
import type { SessionUser } from "@/shared/roles";
import { AppError } from "../common/errors";
import { Me } from "../common/request";
import { fileStore } from "../files/file-store";
import { AccessService } from "./access.service";
import { BooksService } from "./books.service";
import { CatalogueService, type Filters } from "./catalogue.service";
import { DictionariesService } from "./dictionaries.service";

const FILTERS = ["q", "category", "grade", "subject", "lang", "age"] as const;

@Controller("api")
export class CatalogueController {
  constructor(
    private readonly catalogue: CatalogueService,
    private readonly dictionaries: DictionariesService,
    private readonly books: BooksService,
    private readonly access: AccessService,
  ) {}

  @Get("main-page")
  async mainPage() {
    const [shelf, grade, empty] = await Promise.all([this.catalogue.shelf(), this.catalogue.firstGrade(), this.catalogue.empty()]);
    return { shelf, grade, empty };
  }

  @Get("dictionaries")
  lists() {
    return this.dictionaries.list();
  }

  @Get("books")
  search(@Me() viewer: SessionUser | null, @Query() query: Record<string, unknown>) {
    // The same name twice comes as a list; the first one counts.
    const filters = Object.fromEntries(FILTERS.map((name) => [name, [query[name]].flat()[0]])) as Filters;
    return this.catalogue.search(viewer, filters);
  }

  @Get("books/:id")
  page(@Me() viewer: SessionUser | null, @Param("id") id: string) {
    return this.catalogue.page(viewer, Number(id));
  }

  /** The cover of a published book is for everyone; a draft or hidden book only for the owner (001-AC51). */
  @Get("books/:id/cover")
  async cover(@Me() viewer: SessionUser | null, @Param("id") id: string, @Res() response: Response) {
    await this.access.requireKnown(viewer, Number(id));
    const book = await this.books.find(Number(id));
    if (!book) throw new AppError("not_found");
    const picture = await fileStore().readAll(book.coverKey);
    response.set({ "content-type": "image/webp", "cache-control": "private, max-age=300" }).send(picture);
  }
}
