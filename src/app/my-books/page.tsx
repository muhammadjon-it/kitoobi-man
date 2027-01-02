import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { queries } from "@/data/queries";
import { load, Loaded, signedInOr } from "@/data/server";
import { AppShell } from "@/ui/app-shell";
import { MyBooks, PLAIN } from "./my-books";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("common"))("myBooks") };
}

export default async function MyBooksPage() {
  await signedInOr("/my-books");
  const { books } = await load(queries.myBooks);
  return (
    <AppShell colour={books[0]?.colour ?? PLAIN}>
      <Loaded queries={[queries.myBooks]}>
        <MyBooks />
      </Loaded>
    </AppShell>
  );
}
