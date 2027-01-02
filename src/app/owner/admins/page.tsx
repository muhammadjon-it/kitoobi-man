import { queries } from "@/data/queries";
import { Loaded } from "@/data/server";
import { Admins } from "./admins";

export default function AdminsPage() {
  return (
    <Loaded needs="owner" at="/owner/admins" queries={[queries.admins, queries.requests]}>
      <Admins />
    </Loaded>
  );
}
