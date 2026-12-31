import { queries } from "@/data/queries";
import { Loaded } from "@/data/server";
import { AppShell } from "@/ui/app-shell";
import { Catalogue } from "@/ui/catalogue";
import { type Query, readFilters } from "@/ui/filter-values";

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Query> }) {
  const filters = readFilters(await searchParams);
  return (
    <AppShell>
      <Loaded queries={[queries.books(filters), queries.dictionaries]}>
        <Catalogue initial={filters} />
      </Loaded>
    </AppShell>
  );
}
