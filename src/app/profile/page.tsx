import { signedInOr } from "@/data/server";
import { AppShell } from "@/ui/app-shell";
import { Profile } from "./profile";

export default async function ProfilePage() {
  await signedInOr("/profile");
  return (
    <AppShell colour="var(--blue)">
      <Profile />
    </AppShell>
  );
}
