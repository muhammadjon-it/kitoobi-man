import { Injectable } from "@nestjs/common";
import { AppError } from "../common/errors";
import { Prisma } from "../prisma/generated/client";
import { PrismaService, unlessTaken } from "../prisma/prisma.service";

export type Kind = "categories" | "subjects";
export type Names = { nameTg: string; nameRu: string; nameEn: string };

const KEYS = ["nameTg", "nameRu", "nameEn"] as const;
const COLUMNS = { nameTg: "name_tg", nameRu: "name_ru", nameEn: "name_en" } as const;

@Injectable()
export class DictionariesService {
  constructor(private readonly prisma: PrismaService) {}

  /** What the book form and the catalogue filters offer. */
  async list() {
    const [categories, subjects] = await Promise.all([
      this.prisma.category.findMany({ orderBy: { nameTg: "asc" } }),
      this.prisma.subject.findMany({ orderBy: { nameTg: "asc" } }),
    ]);
    return { categories, subjects };
  }

  /** Adds an entry, or renames the one with this id. */
  async save(kind: Kind, input: Names, id?: number): Promise<{ id: number }> {
    const names = Object.fromEntries(KEYS.map((key) => [key, input[key].trim().replace(/\s+/g, " ")])) as Names;
    const wrong = KEYS.filter((key) => !names[key] || names[key].length > 60);
    if (wrong.length > 0) throw new AppError("validation", Object.fromEntries(wrong.map((key) => [key, names[key] ? "long" : "required"])));

    const taken = await this.taken(kind, names, id);
    if (taken.length > 0) throw new AppError("conflict", Object.fromEntries(taken.map((key) => [key, "taken"])));

    // The unique indexes stop two equal names saved at the same moment.
    const saved = await unlessTaken(this.write(kind, names, id));
    if (!saved) throw new AppError("conflict", { nameTg: "taken" });
    if (!saved[0]) throw new AppError("not_found");
    return { id: saved[0].id };
  }

  private write(kind: Kind, data: Names, id?: number): Promise<{ id: number }[]> {
    if (kind === "categories") return id === undefined ? this.prisma.category.createManyAndReturn({ data }) : this.prisma.category.updateManyAndReturn({ where: { id }, data });
    return id === undefined ? this.prisma.subject.createManyAndReturn({ data }) : this.prisma.subject.updateManyAndReturn({ where: { id }, data });
  }

  /** Which of the names another entry already has, whatever the case of the letters. */
  private async taken(kind: Kind, names: Names, id = 0) {
    const same = (key: (typeof KEYS)[number]) => Prisma.sql`lower(${Prisma.raw(COLUMNS[key])}) = lower(${names[key]})`;
    const rows = await this.prisma.$queryRaw<Record<(typeof KEYS)[number], boolean>[]>`
      select ${same("nameTg")} as "nameTg", ${same("nameRu")} as "nameRu", ${same("nameEn")} as "nameEn"
      from ${Prisma.raw(kind)} where id <> ${id} and (${Prisma.join(KEYS.map(same), " or ")})`;
    return KEYS.filter((key) => rows.some((row) => row[key]));
  }
}
