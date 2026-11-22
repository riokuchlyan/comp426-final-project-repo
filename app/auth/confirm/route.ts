import { NextResponse } from "next/server";
import {
  createSupabaseServerClient,
  isConfigured,
} from "@/utils/supabase/clients/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token_hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  if (
    token_hash &&
    (type === "signup" || type === "email" || type === "recovery") &&
    isConfigured()
  ) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash, type });
    if (!error)
      return NextResponse.redirect(
        new URL(
          type === "recovery" ? "/reset-password" : "/boards",
          url.origin,
        ),
      );
  }
  return NextResponse.redirect(new URL("/login?notice=expired", url.origin));
}
