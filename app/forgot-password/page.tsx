import AuthForm from "@/components/auth-form";
import { isConfigured } from "@/utils/supabase/clients/server";

export default function ForgotPasswordPage() {
  return <AuthForm mode="forgot" configured={isConfigured()} />;
}
