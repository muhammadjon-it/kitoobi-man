import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { queries } from "@/data/queries";
import { currentUser, load, Loaded } from "@/data/server";
import { withNext } from "@/shared/safe-next";
import { AppShell } from "@/ui/app-shell";
import { MyBooks, PLAIN } from "./my-books";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("common"))("myBooks") };
}

export default async function MyBooksPage() {
  if (!(await currentUser())) redirect(withNext("/login", "/my-books"));
  const { books } = await load(queries.myBooks);
  return (
    <AppShell colour={books[0]?.colour ?? PLAIN}>
      <Loaded queries={[queries.myBooks]}>
        <MyBooks />
      </Loaded>
    </AppShell>
  );
}
