import { RecoverForm } from "./recover-form";

export default async function RecoverPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <RecoverForm token={token ?? ""} />;
}
