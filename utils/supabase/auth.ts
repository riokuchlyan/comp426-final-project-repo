import { redirect } from "next/navigation";
import { createSupabaseServerClient, isConfigured } from "./clients/server";

export async function requireUser() {
  if (!isConfigured()) redirect("/login");
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  return user;
}
