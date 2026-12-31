import { AuthFrame } from "@/ui/auth-frame";
import { RegisterForm } from "./register-form";

export default function RegisterPage() {
  return (
    <AuthFrame page="register">
      <RegisterForm />
    </AuthFrame>
  );
}
