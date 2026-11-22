import AuthForm from "@/components/auth-form";
import { requireUser } from "@/utils/supabase/auth";

export const dynamic = "force-dynamic";
export default async function ResetPasswordPage() {
  await requireUser();
  return <AuthForm mode="reset" configured />;
}
