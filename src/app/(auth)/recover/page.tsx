import { safeNext } from "@/shared/safe-next";
import { AuthFrame } from "@/ui/auth-frame";
import { RecoverForm } from "./recover-form";

export default async function RecoverPage({ searchParams }: { searchParams: Promise<{ token?: string; next?: string }> }) {
  const { token, next } = await searchParams;
  return (
    <AuthFrame page="recover">
      <RecoverForm token={token ?? ""} next={safeNext(next)} />
    </AuthFrame>
  );
}
