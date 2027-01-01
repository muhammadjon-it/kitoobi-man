import { redirect } from "next/navigation";
import { queries } from "@/data/queries";
import { currentUser, load, Loaded } from "@/data/server";
import { catalogAddress, type Query, readFilters } from "@/ui/filter-values";
import { MainPage } from "@/ui/main-page";

/** The main page is for guests; an address with filters is an old link to the catalogue (014-D1). */
export default async function HomePage({ searchParams }: { searchParams: Promise<Query> }) {
  const catalog = catalogAddress(readFilters(await searchParams));
  if (catalog !== catalogAddress() || (await currentUser())) redirect(catalog);
  const { shelf, grade, empty } = await load(queries.mainPage);
  return (
    <Loaded queries={[queries.books({ grade: String(grade) })]}>
      <MainPage shelf={shelf} grade={grade} empty={empty} />
    </Loaded>
  );
}
