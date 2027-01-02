import { queries } from "@/data/queries";
import { Loaded } from "@/data/server";
import { OwnerBooks } from "./owner-books";

export default function OwnerPage() {
  return (
    <Loaded needs="owner" at="/owner" queries={[queries.ownerBooks]}>
      <OwnerBooks />
    </Loaded>
  );
}
