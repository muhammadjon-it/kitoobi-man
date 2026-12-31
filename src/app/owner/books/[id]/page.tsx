import { queries } from "@/data/queries";
import { Loaded } from "@/data/server";
import { OwnerBook } from "./owner-book";

export default async function OwnerBookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Loaded needs="owner" queries={[queries.ownerBook(id), queries.dictionaries, queries.chapters(id)]}>
      <OwnerBook id={id} />
    </Loaded>
  );
}
