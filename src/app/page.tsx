import { redirect } from "next/navigation";
import { queries } from "@/data/queries";
import { currentUser, load } from "@/data/server";
import { safeNext, withNext } from "@/shared/safe-next";
import { catalogAddress, type Query, readFilters } from "@/ui/filter-values";
import { MainPage } from "@/ui/main-page";
import { SignInWindow } from "@/ui/sign-in-window";

/** The main page is for guests; an address with filters is an old link to the catalogue (014-D1). */
export default async function HomePage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  const catalog = catalogAddress(readFilters(query));
  if (await currentUser()) redirect(next === "/" ? catalog : next);
  if (catalog !== catalogAddress()) redirect(catalog);
  return (
    <>
      {next !== "/" && (
        // The window needs scripts; without them the page for signing in has the same aim (018-AC9).
        <noscript>
          <meta httpEquiv="refresh" content={`0;url=${withNext("/login", next)}`} />
        </noscript>
      )}
      <MainPage wanted={next} {...await load(queries.mainPage)} />
      <SignInWindow wanted={next} />
    </>
  );
}
