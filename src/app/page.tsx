import { redirect } from "next/navigation";
import { currentUser } from "@/server/accounts/current-user";
import { firstGrade, newestBooks } from "@/server/catalog/main-page";
import { searchBooks } from "@/server/catalog/search";
import { catalogAddress, type Query, readFilters } from "@/ui/filter-values";
import { MainPage } from "@/ui/main-page";

/** The main page is for guests; an address with filters is an old link to the catalogue (014-D1). */
export default async function HomePage({ searchParams }: { searchParams: Promise<Query> }) {
  const catalog = catalogAddress(readFilters(await searchParams));
  if (catalog !== catalogAddress() || (await currentUser())) redirect(catalog);
  const [shelf, grade] = await Promise.all([newestBooks(), firstGrade()]);
  const { books } = await searchBooks(null, { grade: String(grade) });
  return <MainPage shelf={shelf} grade={grade} books={books} />;
}
