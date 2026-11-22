import AuthForm from "@/components/auth-form";
import { isConfigured } from "@/utils/supabase/clients/server";

export default function SignupPage() {
  return <AuthForm mode="signup" configured={isConfigured()} />;
}
