import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import { PrismaPg } from "@prisma/adapter-pg";
import { databaseUrl } from "./address";
import { Prisma, PrismaClient } from "./generated/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    super({ adapter: new PrismaPg({ connectionString: databaseUrl(), max: 10 }) });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}

/** A unique index has refused the row: somebody else already has this value. */
export const isTaken = (error: unknown): boolean => error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

/** Runs a write that a unique index may refuse; `null` means that it was refused. */
export async function unlessTaken<T>(write: Promise<T>): Promise<T | null> {
  try {
    return await write;
  } catch (error) {
    if (isTaken(error)) return null;
    throw error;
  }
}

/** A number from an address or a form that can be the id of a row. */
export const isId = (id: number): boolean => Number.isInteger(id) && id > 0 && id < 2 ** 31;

// The database keeps days without a time; the site speaks of them as "YYYY-MM-DD".
export const toDay = (date: Date): string => date.toISOString().slice(0, 10);
export const fromDay = (day: string): Date => new Date(`${day}T00:00:00Z`);
