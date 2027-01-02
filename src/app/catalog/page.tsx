import { queries } from "@/data/queries";
import { Loaded, signedInOr } from "@/data/server";
import { AppShell } from "@/ui/app-shell";
import { Catalogue } from "@/ui/catalogue";
import { asQuery, catalogAddress, type Query, readFilters } from "@/ui/filter-values";

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Query> }) {
  const filters = readFilters(await searchParams);
  await signedInOr(catalogAddress(filters));
  return (
    <AppShell>
      <Loaded queries={[queries.books(filters), queries.dictionaries]} optional={asQuery(filters) ? [] : [queries.myBooks]}>
        <Catalogue />
      </Loaded>
    </AppShell>
  );
}
