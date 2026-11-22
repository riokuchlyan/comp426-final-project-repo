import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { soundsTable } from "@/server/db/schema";
import {
  DraftSound,
  SoundIdentity,
  UploadRequest,
  maxFileSize,
} from "@/server/models/inputs";
import { detectAudioType, ownsStoragePath } from "@/utils/audio-file";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const soundsRouter = createTRPCRouter({
  mine: protectedProcedure.query(({ ctx }) =>
    getDb()
      .select()
      .from(soundsTable)
      .where(eq(soundsTable.ownerId, ctx.user.id))
      .orderBy(desc(soundsTable.createdAt)),
  ),
  prepareUpload: protectedProcedure
    .input(UploadRequest)
    .mutation(async ({ ctx, input }) => {
      const extension =
        input.contentType === "audio/mpeg"
          ? "mp3"
          : input.contentType === "audio/ogg"
            ? "ogg"
            : "wav";
      const path = `${ctx.user.id}/${randomUUID()}.${extension}`;
      const { data, error } = await ctx.supabase.storage
        .from("sounds")
        .createSignedUploadUrl(path);
      if (error || !data)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not start the upload. Try again.",
        });
      return { path, token: data.token };
    }),
  create: protectedProcedure
    .input(DraftSound)
    .mutation(async ({ ctx, input }) => {
      if (!ownsStoragePath(ctx.user.id, input.storagePath))
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid upload path.",
        });
      const { data, error } = await ctx.supabase.storage
        .from("sounds")
        .download(input.storagePath);
      if (error || !data)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Upload the audio file first.",
        });
      if (data.size > maxFileSize)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Sounds must be 5 MB or smaller.",
        });
      const contentType = detectAudioType(
        new Uint8Array(await data.arrayBuffer()),
      );
      if (!contentType)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Choose an MP3, WAV, or OGG audio file.",
        });
      const [existing] = await getDb()
        .select()
        .from(soundsTable)
        .where(eq(soundsTable.storagePath, input.storagePath));
      if (existing) return existing;
      const [sound] = await getDb()
        .insert(soundsTable)
        .values({
          ...input,
          ownerId: ctx.user.id,
          contentType,
          size: data.size,
        })
        .returning();
      return sound;
    }),
  rename: protectedProcedure
    .input(SoundIdentity.merge(DraftSound.pick({ name: true })))
    .mutation(async ({ ctx, input }) => {
      const [sound] = await getDb()
        .update(soundsTable)
        .set({ name: input.name })
        .where(
          and(
            eq(soundsTable.id, input.soundId),
            eq(soundsTable.ownerId, ctx.user.id),
          ),
        )
        .returning();
      if (!sound)
        throw new TRPCError({ code: "NOT_FOUND", message: "Sound not found." });
      return sound;
    }),
  delete: protectedProcedure
    .input(SoundIdentity)
    .mutation(async ({ ctx, input }) => {
      const [sound] = await getDb()
        .select()
        .from(soundsTable)
        .where(
          and(
            eq(soundsTable.id, input.soundId),
            eq(soundsTable.ownerId, ctx.user.id),
          ),
        );
      if (!sound)
        throw new TRPCError({ code: "NOT_FOUND", message: "Sound not found." });
      const { error } = await ctx.supabase.storage
        .from("sounds")
        .remove([sound.storagePath]);
      if (error)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not remove the audio file. Try again.",
        });
      await getDb()
        .delete(soundsTable)
        .where(
          and(
            eq(soundsTable.id, input.soundId),
            eq(soundsTable.ownerId, ctx.user.id),
          ),
        );
      return { success: true };
    }),
});
