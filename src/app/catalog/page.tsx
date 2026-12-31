import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { listDictionaries } from "@/server/catalog/dictionaries";
import { searchBooks } from "@/server/catalog/search";
import { AppShell } from "@/ui/app-shell";
import { Catalogue } from "@/ui/catalogue";
import { type Query, readFilters } from "@/ui/filter-values";

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Query> }) {
  const filters = readFilters(await searchParams);
  const user = await currentUser();
  const [found, dictionaries] = await Promise.all([searchBooks(user, filters), listDictionaries()]);
  return (
    <AppShell>
      <Catalogue initial={found} initialFilters={filters} dictionaries={dictionaries} owner={hasRole(user, "owner")} />
    </AppShell>
  );
}
