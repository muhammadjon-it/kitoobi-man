import { safeNext } from "@/server/accounts/login";
import { AuthFrame } from "@/ui/auth-frame";
import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthFrame page="login">
      <LoginForm next={safeNext(next)} />
    </AuthFrame>
  );
}
