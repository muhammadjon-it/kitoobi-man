import type { Metadata } from "next";
import { queries } from "@/data/queries";
import { load, Loaded } from "@/data/server";
import { AppShell } from "@/ui/app-shell";
import { Book } from "./book";

type Props = { params: Promise<{ id: string }> };

const query = async (params: Props["params"]) => queries.book((await params).id);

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
