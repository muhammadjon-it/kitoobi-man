import { redirect } from "next/navigation";
import { currentUser } from "@/server/accounts/current-user";
import { newestBooks } from "@/server/catalog/main-page";
import { catalogAddress, type Query, readFilters } from "@/ui/filter-values";
import { MainPage } from "@/ui/main-page";

/** The main page is for guests; an address with filters is an old link to the catalogue (014-D1). */
export default async function HomePage({ searchParams }: { searchParams: Promise<Query> }) {
  const catalog = catalogAddress(readFilters(await searchParams));
  if (catalog !== catalogAddress() || (await currentUser())) redirect(catalog);
  return <MainPage shelf={await newestBooks()} />;
}
