import AuthForm from "@/components/auth-form";
import { isConfigured } from "@/utils/supabase/clients/server";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return <AuthForm mode="login" configured={isConfigured()} notice={notice} />;
}
