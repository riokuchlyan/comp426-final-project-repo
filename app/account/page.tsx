import { requireUser } from "@/utils/supabase/auth";
import AccountPage from "./account-page";

export const dynamic = "force-dynamic";
export default async function Page() {
  await requireUser();
  return <AccountPage />;
}
