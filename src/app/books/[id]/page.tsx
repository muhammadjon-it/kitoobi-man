import type { Metadata } from "next";
import { queries } from "@/data/queries";
import { load, Loaded, signedInOr } from "@/data/server";
import { AppShell } from "@/ui/app-shell";
import { Book } from "./book";

type Props = { params: Promise<{ id: string }> };

/** A guest goes away before anyone looks for the book, so the answer does not tell whether it exists. */
async function query(params: Props["params"]) {
  const { id } = await params;
  await signedInOr(`/books/${encodeURIComponent(id)}`);
  return queries.book(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await load(await query(params))).book.title };
}

export default async function BookPage({ params }: Props) {
  const { colour } = await load(await query(params));
  return (
    <AppShell colour={colour}>
      <Loaded queries={[await query(params)]}>
        <Book id={(await params).id} />
      </Loaded>
    </AppShell>
  );
}
