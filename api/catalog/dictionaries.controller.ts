import { Controller, Get, Param, ParseEnumPipe, Patch, Post } from "@nestjs/common";
import { Needs } from "../common/access.guard";
import { AppError } from "../common/errors";
import { JsonBody, text } from "../common/request";
import { DictionariesService, type Kind } from "./dictionaries.service";

const KINDS: Record<Kind, Kind> = { categories: "categories", subjects: "subjects" };
const OfKind = () => Param("kind", new ParseEnumPipe(KINDS, { exceptionFactory: () => new AppError("not_found") }));
const names = (body: Record<string, unknown>) => ({ nameTg: text(body.nameTg), nameRu: text(body.nameRu), nameEn: text(body.nameEn) });

/** The same routes serve `/api/owner/categories` and `/api/owner/subjects`. */
@Controller("api/owner/:kind")
@Needs("owner")
export class DictionariesController {
  constructor(private readonly dictionaries: DictionariesService) {}

  @Get()
  async list(@OfKind() kind: Kind) {
    return { entries: (await this.dictionaries.list())[kind] };
  }

  @Post()
  add(@OfKind() kind: Kind, @JsonBody() body: Record<string, unknown>) {
    return this.dictionaries.save(kind, names(body));
  }

  @Patch()
  rename(@OfKind() kind: Kind, @JsonBody() body: Record<string, unknown>) {
    return this.dictionaries.save(kind, names(body), Number(body.id) || 0);
  }
}
