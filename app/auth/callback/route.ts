import { NextResponse } from "next/server";
import {
  createSupabaseServerClient,
  isConfigured,
} from "@/utils/supabase/clients/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code && isConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error)
      return NextResponse.redirect(
        new URL(
          url.searchParams.get("next") === "/reset-password"
            ? "/reset-password"
            : "/boards",
          url.origin,
        ),
      );
  }
  return NextResponse.redirect(new URL("/login?notice=expired", url.origin));
}
