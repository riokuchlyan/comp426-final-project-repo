import { requireUser } from "@/utils/supabase/auth";
import LibraryPage from "./library-page";

export const dynamic = "force-dynamic";
export default async function Page() {
  await requireUser();
  return <LibraryPage />;
}
