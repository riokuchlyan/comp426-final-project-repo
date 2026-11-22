import { requireUser } from "@/utils/supabase/auth";
import BoardsPage from "./boards-page";

export const dynamic = "force-dynamic";
export default async function Page() {
  await requireUser();
  return <BoardsPage />;
}
