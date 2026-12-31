import { AuthFrame } from "@/ui/auth-frame";
import { RecoverForm } from "./recover-form";

export default async function RecoverPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthFrame page="recover">
      <RecoverForm token={token ?? ""} />
    </AuthFrame>
  );
}
