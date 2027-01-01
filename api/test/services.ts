// Short names for what the tests set up and look at.
import type { Role } from "@/shared/roles";
import { AccountsService } from "../accounts/accounts.service";
import { SessionsService } from "../accounts/sessions.service";
import { BooksService } from "../catalog/books.service";
import { CatalogueService } from "../catalog/catalogue.service";
import { ChapterFinder } from "../catalog/chapter-finder.service";
import { ChaptersService } from "../catalog/chapters.service";
import { DictionariesService } from "../catalog/dictionaries.service";
import { VersionsService } from "../catalog/versions.service";
import { db, service } from "./app";

type Args<M> = M extends (...args: infer A) => unknown ? A : never;

export const register = (...args: Args<AccountsService["register"]>) => service(AccountsService).register(...args);
export const createSession = (userId: number) => service(SessionsService).create(userId);
export const findSessionUser = (token: string) => service(SessionsService).find(token);
export const setRole = (id: number, role: Role) => db().user.update({ where: { id }, data: { role } });

export const createBook = (...args: Args<BooksService["create"]>) => service(BooksService).create(...args);
export const findBook = (id: number) => service(BooksService).find(id);
export const listBooks = () => service(BooksService).list();
export const publishBook = (id: number, permission: boolean) => service(BooksService).publish(id, permission);
export const hideBook = (id: number) => service(BooksService).hide(id);

export const saveDraft = (id: number, chapters: unknown) => service(ChaptersService).saveDraft(id, chapters);
export const confirmChapters = (id: number) => service(ChaptersService).confirm(id);
export const readerChapters = (id: number) => service(ChaptersService).forReaders(id);
export const editorChapters = (id: number) => service(ChaptersService).forEditor(id);
export const requestChapters = (versionId: number) => service(ChapterFinder).request(versionId);
export const findChaptersFor = (versionId: number) => service(ChapterFinder).find(versionId);

export const versionHistory = (id: number) => service(VersionsService).forReaders(id);
export const allVersions = (id: number) => service(VersionsService).forOwner(id);

export const saveEntry = (...args: Args<DictionariesService["save"]>) => service(DictionariesService).save(...args);
export const listDictionaries = () => service(DictionariesService).list();
export const newestBooks = () => service(CatalogueService).shelf();
export const noBooks = () => service(CatalogueService).empty();
export const firstGrade = () => service(CatalogueService).firstGrade();
