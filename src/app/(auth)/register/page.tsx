import { safeNext } from "@/shared/safe-next";
import { AuthFrame } from "@/ui/auth-frame";
import { RegisterForm } from "./register-form";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthFrame page="register">
      <RegisterForm next={safeNext(next)} />
    </AuthFrame>
  );
}
