import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { listDictionaries } from "@/server/catalog/dictionaries";
import { searchBooks } from "@/server/catalog/search";
import { AppShell } from "@/ui/app-shell";
import { Catalogue } from "@/ui/catalogue";
import { NO_FILTERS, type FilterValues } from "@/ui/catalog-filters";

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const user = await currentUser();
  const filters = Object.fromEntries(
    Object.keys(NO_FILTERS).map((name) => {
      const value = query[name];
      return [name, typeof value === "string" ? value : ""];
    }),
  ) as FilterValues;
  const [found, dictionaries] = await Promise.all([searchBooks(user, filters), listDictionaries()]);
  return (
    <AppShell>
      <Catalogue initial={found} initialFilters={filters} dictionaries={dictionaries} owner={hasRole(user, "owner")} />
    </AppShell>
  );
}
