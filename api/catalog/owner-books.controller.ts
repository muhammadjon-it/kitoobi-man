import { Controller, Get, Param, Patch, Post, Put, Req } from "@nestjs/common";
import { Needs } from "../common/access.guard";
import { AppError } from "../common/errors";
import { JsonBody, type SiteRequest, text } from "../common/request";
import { maxPdfMb, takePdf } from "../pdf/intake";
import { bookInput } from "./book-rules";
import { BooksService } from "./books.service";
import { ChapterFinder } from "./chapter-finder.service";
import { ChaptersService } from "./chapters.service";
import { VersionsService } from "./versions.service";

type Body = Record<string, unknown>;

@Controller("api/owner/books")
@Needs("owner")
export class OwnerBooksController {
  constructor(
    private readonly books: BooksService,
    private readonly chapters: ChaptersService,
    private readonly versions: VersionsService,
    private readonly finder: ChapterFinder,
  ) {}

  @Get()
  async list() {
    return { books: await this.books.list() };
  }

  @Post()
  create(@JsonBody() body: Body) {
    return this.books.create({ ...bookInput(body), uploadId: text(body.uploadId) });
  }

  /** Asked before a file is sent: a browser cannot hear a refusal while it is still sending (001-AC33). */
  @Get("file")
  fileLimit() {
    return { maxMb: maxPdfMb() };
  }

  /** The body is the PDF itself, so it goes to the disk as it comes and is never held whole. */
  @Post("file")
  async upload(@Req() request: SiteRequest) {
    // The site passes the size on under its own name, because the body reaches us in pieces (ADR-0013).
    const size = Number(request.headers["x-file-size"] ?? request.headers["content-length"]);
    if (size === 0) throw new AppError("validation", { file: "required" });
    const { id, pages } = await takePdf(request, size > 0 ? size : null);
    return { uploadId: id, pages };
  }

  @Get(":id")
  async one(@Param("id") id: string) {
    const book = await this.books.find(Number(id));
    if (!book) throw new AppError("not_found");
    return { book, versions: await this.versions.forOwner(book.id) };
  }

  @Patch(":id")
  update(@Param("id") id: string, @JsonBody() body: Body) {
    return this.books.update(Number(id), bookInput(body));
  }

  @Post(":id/publish")
  publish(@Param("id") id: string, @JsonBody() body: Body) {
    return this.books.publish(Number(id), body.permission === true);
  }

  @Post(":id/hide")
  hide(@Param("id") id: string) {
    return this.books.hide(Number(id));
  }

  @Post(":id/versions")
  addVersion(@Param("id") id: string, @JsonBody() body: Body) {
    return this.versions.add(Number(id), { uploadId: text(body.uploadId), note: text(body.note) });
  }

  @Get(":id/chapters")
  readChapters(@Param("id") id: string) {
    return this.chapters.forEditor(Number(id));
  }

  @Put(":id/chapters")
  saveChapters(@Param("id") id: string, @JsonBody() body: Body) {
    return this.chapters.saveDraft(Number(id), body.chapters);
  }

  @Post(":id/chapters")
  async confirmChapters(@Param("id") id: string, @JsonBody() { action }: Body) {
    if (action === "confirm") return this.chapters.confirm(Number(id));
    if (action === "retry") return this.finder.request((await this.chapters.latestVersion(Number(id))).id);
    throw new AppError("validation");
  }
}
