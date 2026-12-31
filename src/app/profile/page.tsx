import { redirect } from "next/navigation";
import { currentUser } from "@/data/server";
import { AppShell } from "@/ui/app-shell";
import { Profile } from "./profile";

export default async function ProfilePage() {
  if (!(await currentUser())) redirect(`/login?next=${encodeURIComponent("/profile")}`);
  return (
    <AppShell colour="var(--blue)">
      <Profile />
    </AppShell>
  );
}
