import { Injectable } from "@nestjs/common";
import { dushanbeDay } from "@/shared/clock";
import type { SessionUser } from "@/shared/roles";
import { AppError } from "../common/errors";
import { Prisma } from "../prisma/generated/client";
import { PrismaService } from "../prisma/prisma.service";
import { foldText } from "../text/fold";
import { AccessService } from "./access.service";
import { decideBookAccess, refusedFor, type Viewer } from "./book-access";
import { BOOK_LANGUAGES } from "./book-rules";
import { ChaptersService } from "./chapters.service";
import { coverColour } from "./cover-colour";
import type { Names } from "./dictionaries.service";
import { VersionsService } from "./versions.service";

export type Filters = Partial<Record<"q" | "category" | "grade" | "subject" | "lang" | "age", string | null>>;
type BookLanguage = (typeof BOOK_LANGUAGES)[number];
type Row = { id: number; title: string; author: string; year: number; age: number; grade: number | null; subject: Names | null };

const SHELF_MIN = 5;
const SHELF_MAX = 7;
const names = { select: { nameTg: true, nameRu: true, nameEn: true } } as const;

/** What readers and guests see: published books only. */
@Injectable()
export class CatalogueService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
    private readonly chapters: ChaptersService,
    private readonly versions: VersionsService,
  ) {}

  /** Books that fit the search and every filter, in the order of the Tajik alphabet (001-AC10 to 001-AC12). */
  async search(viewer: Viewer, filters: Filters) {
    // SQL, because Prisma cannot sort by the Tajik alphabet (ADR-0014).
    const found = await this.prisma.$queryRaw<Row[]>`
      select b.id, b.title, b.author, b.year, b.age, b.grade,
        case when s.id is not null then json_build_object('nameTg', s.name_tg, 'nameRu', s.name_ru, 'nameEn', s.name_en) end as subject
      from books b left join subjects s on s.id = b.subject_id
      where ${Prisma.join(conditions(filters), " and ")}
      order by b.title collate tajik, b.grade, b.id`;

    const day = dushanbeDay();
    const books = found.map((book) => ({ ...book, locked: refusedFor(decideBookAccess(viewer, { status: "published", age: book.age }, { day }), "age") }));
    // "Nothing fits" and "there are no books yet" are different answers (001-AC13, 001-AC14).
    const empty = books.length === 0 && (await this.prisma.book.count({ where: { status: "published" } })) === 0;
    return { books, empty };
  }

  /** Everything the page of a book shows. The keys of its files stay on the server. */
  async page(viewer: SessionUser | null, id: number) {
    const access = await this.access.requireKnown(viewer, id);
    const found = await this.prisma.book.findUnique({
      where: { id },
      select: { id: true, title: true, author: true, year: true, age: true, lang: true, grade: true, currentVersionId: true, versions: true, category: names, subject: names },
    });
    const version = found?.versions.find((one) => one.id === found.currentVersionId);
    if (!found || !version) throw new AppError("not_found");
    const { versions, currentVersionId, lang, ...book } = found;
    void [versions, currentVersionId];
    return {
      book: { ...book, lang: lang as BookLanguage, pages: version.pages },
      colour: await coverColour(version.coverKey),
      access,
      chapters: await this.chapters.forReaders(id),
      history: await this.versions.forReaders(id),
    };
  }

  /** The covers of the shelf on the main page. With too few books it is empty, and the page shows our own samples (014-D3). */
  async shelf(): Promise<{ id: number; title: string }[]> {
    const found = await this.prisma.book.findMany({
      where: { status: "published" },
      select: { id: true, title: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: SHELF_MAX,
    });
    return found.length < SHELF_MIN ? [] : found;
  }

  /** The class the main page starts with: the lowest one that has a book to show. */
  async firstGrade(): Promise<number> {
    const { _min } = await this.prisma.book.aggregate({ where: { status: "published" }, _min: { grade: true } });
    return _min.grade ?? 1;
  }

  /** True while no book is published: then the main page shows the sample books of class 1 (017-AC3). */
  async empty(): Promise<boolean> {
    return (await this.prisma.book.findFirst({ where: { status: "published" }, select: { id: true } })) === null;
  }
}

function conditions(filters: Filters): Prisma.Sql[] {
  const question = foldText(filters.q ?? "").slice(0, 200);
  const lang = BOOK_LANGUAGES.find((value) => value === filters.lang);
  const numbers = { category_id: filters.category, grade: filters.grade, subject_id: filters.subject, age: filters.age };
  return [
    Prisma.sql`b.status = 'published'`,
    ...(question ? [Prisma.sql`b.search_text like ${`%${question.replace(/[\\%_]/g, "\\$&")}%`}`] : []),
    ...(lang ? [Prisma.sql`b.lang = ${lang}`] : []),
    // A filter that is not a number is no filter.
    ...Object.entries(numbers).flatMap(([column, value]) => (value && /^\d{1,9}$/.test(value) ? [Prisma.sql`b.${Prisma.raw(column)} = ${Number(value)}`] : [])),
  ];
}
