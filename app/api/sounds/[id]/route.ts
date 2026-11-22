import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/server/db";
import { boardsTable, boardSoundsTable, soundsTable } from "@/server/db/schema";
import {
  createSupabaseServerClient,
  isConfigured,
} from "@/utils/supabase/clients/server";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isConfigured() || !z.string().uuid().safeParse(id).success)
    return new Response("Not found", { status: 404 });
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [sound] = await getDb()
    .select()
    .from(soundsTable)
    .where(eq(soundsTable.id, id));
  if (!sound) return new Response("Not found", { status: 404 });
  if (sound.ownerId !== user?.id) {
    const [shared] = await getDb()
      .select({ id: boardsTable.id })
      .from(boardSoundsTable)
      .innerJoin(boardsTable, eq(boardsTable.id, boardSoundsTable.boardId))
      .where(
        and(eq(boardSoundsTable.soundId, id), eq(boardsTable.isPublic, true)),
      )
      .limit(1);
    if (!shared) return new Response("Not found", { status: 404 });
  }
  const { data, error } = await supabase.storage
    .from("sounds")
    .createSignedUrl(sound.storagePath, 60);
  if (error || !data) return new Response("Audio unavailable", { status: 404 });
  return new Response(null, {
    status: 302,
    headers: { Location: data.signedUrl, "Cache-Control": "private, no-store" },
  });
}
