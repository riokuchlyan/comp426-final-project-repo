import { TRPCError } from "@trpc/server";
import { and, asc, count, desc, eq, ilike, sql } from "drizzle-orm";
import { getDb } from "@/server/db";
import {
  boardsTable,
  boardSoundsTable,
  profilesTable,
  soundsTable,
} from "@/server/db/schema";
import {
  BoardIdentity,
  BoardSearch,
  DraftBoard,
  PadIdentity,
  UpdatePad,
  colors,
} from "@/server/models/inputs";
import type { SoundPad } from "@/server/models/types";
import { canReadBoard } from "@/utils/audio-file";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc";

async function ownedBoard(boardId: string, userId: string) {
  const [board] = await getDb()
    .select()
    .from(boardsTable)
    .where(and(eq(boardsTable.id, boardId), eq(boardsTable.ownerId, userId)));
  if (!board)
    throw new TRPCError({ code: "NOT_FOUND", message: "Board not found." });
  return board;
}

function boardList() {
  return getDb()
    .select({
      id: boardsTable.id,
      ownerId: boardsTable.ownerId,
      name: boardsTable.name,
      description: boardsTable.description,
      isPublic: boardsTable.isPublic,
      createdAt: boardsTable.createdAt,
      ownerName: profilesTable.name,
      soundCount: count(boardSoundsTable.soundId),
    })
    .from(boardsTable)
    .innerJoin(profilesTable, eq(boardsTable.ownerId, profilesTable.id))
    .leftJoin(boardSoundsTable, eq(boardsTable.id, boardSoundsTable.boardId));
}

export const boardsRouter = createTRPCRouter({
  mine: protectedProcedure.query(({ ctx }) =>
    boardList()
      .where(eq(boardsTable.ownerId, ctx.user.id))
      .groupBy(boardsTable.id, profilesTable.name)
      .orderBy(desc(boardsTable.createdAt)),
  ),
  explore: publicProcedure.input(BoardSearch).query(async ({ ctx, input }) => {
    if (!ctx.supabase) return { boards: [], hasMore: false };
    const search = input.search.replace(/[\\%_]/g, "\\$&");
    const boards = await boardList()
      .where(
        and(
          eq(boardsTable.isPublic, true),
          ilike(boardsTable.name, `%${search}%`),
        ),
      )
      .groupBy(boardsTable.id, profilesTable.name)
      .orderBy(desc(boardsTable.createdAt), desc(boardsTable.id))
      .limit(25)
      .offset(input.page * 24);
    return { boards: boards.slice(0, 24), hasMore: boards.length > 24 };
  }),
  get: publicProcedure.input(BoardIdentity).query(async ({ ctx, input }) => {
    if (!ctx.supabase)
      throw new TRPCError({ code: "NOT_FOUND", message: "Board not found." });
    const [board] = await getDb()
      .select({
        id: boardsTable.id,
        ownerId: boardsTable.ownerId,
        name: boardsTable.name,
        description: boardsTable.description,
        isPublic: boardsTable.isPublic,
        createdAt: boardsTable.createdAt,
        ownerName: profilesTable.name,
      })
      .from(boardsTable)
      .innerJoin(profilesTable, eq(boardsTable.ownerId, profilesTable.id))
      .where(eq(boardsTable.id, input.boardId));
    if (!board || !canReadBoard(board, ctx.user?.id))
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "This board is private or no longer exists.",
      });
    const rows = await getDb()
      .select({
        soundId: boardSoundsTable.soundId,
        label: boardSoundsTable.label,
        emoji: boardSoundsTable.emoji,
        color: boardSoundsTable.color,
        shortcut: boardSoundsTable.shortcut,
        volume: boardSoundsTable.volume,
        position: boardSoundsTable.position,
        duration: soundsTable.duration,
      })
      .from(boardSoundsTable)
      .innerJoin(soundsTable, eq(soundsTable.id, boardSoundsTable.soundId))
      .where(eq(boardSoundsTable.boardId, board.id))
      .orderBy(asc(boardSoundsTable.position), asc(boardSoundsTable.soundId));
    const pads = rows.map((pad) => ({
      ...pad,
      url: `/api/sounds/${pad.soundId}`,
    })) as SoundPad[];
    return { ...board, canEdit: board.ownerId === ctx.user?.id, pads };
  }),
  create: protectedProcedure
    .input(DraftBoard)
    .mutation(async ({ ctx, input }) => {
      const [board] = await getDb()
        .insert(boardsTable)
        .values({ ...input, ownerId: ctx.user.id })
        .returning();
      return board;
    }),
  update: protectedProcedure
    .input(BoardIdentity.merge(DraftBoard))
    .mutation(async ({ ctx, input }) => {
      const { boardId, ...values } = input;
      await ownedBoard(boardId, ctx.user.id);
      const [board] = await getDb()
        .update(boardsTable)
        .set(values)
        .where(
          and(
            eq(boardsTable.id, boardId),
            eq(boardsTable.ownerId, ctx.user.id),
          ),
        )
        .returning();
      return board;
    }),
  delete: protectedProcedure
    .input(BoardIdentity)
    .mutation(async ({ ctx, input }) => {
      await ownedBoard(input.boardId, ctx.user.id);
      await getDb()
        .delete(boardsTable)
        .where(
          and(
            eq(boardsTable.id, input.boardId),
            eq(boardsTable.ownerId, ctx.user.id),
          ),
        );
      return { success: true };
    }),
  addSound: protectedProcedure
    .input(PadIdentity)
    .mutation(async ({ ctx, input }) => {
      await ownedBoard(input.boardId, ctx.user.id);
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
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Sound not found in your library.",
        });
      await getDb().transaction(async (tx) => {
        await tx.execute(
          sql`SELECT id FROM boards WHERE id = ${input.boardId} FOR UPDATE`,
        );
        const existing = await tx
          .select()
          .from(boardSoundsTable)
          .where(eq(boardSoundsTable.boardId, input.boardId));
        if (existing.some((pad) => pad.soundId === input.soundId))
          throw new TRPCError({
            code: "CONFLICT",
            message: "That sound is already on this board.",
          });
        if (existing.length >= 32)
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "A board can hold up to 32 sounds.",
          });
        const shortcut =
          "1234567890qwertyuiopasdfghjklzxcvbnm"
            .split("")
            .find((key) => !existing.some((pad) => pad.shortcut === key)) ??
          null;
        await tx.insert(boardSoundsTable).values({
          ...input,
          label: sound.name.slice(0, 30),
          color: colors[existing.length % colors.length],
          shortcut,
          position: Math.max(-1, ...existing.map((pad) => pad.position)) + 1,
        });
      });
      return { success: true };
    }),
  updatePad: protectedProcedure
    .input(UpdatePad)
    .mutation(async ({ ctx, input }) => {
      await ownedBoard(input.boardId, ctx.user.id);
      const { boardId, soundId, ...values } = input;
      return getDb().transaction(async (tx) => {
        await tx.execute(
          sql`SELECT id FROM boards WHERE id = ${boardId} FOR UPDATE`,
        );
        if (values.shortcut) {
          const [existing] = await tx
            .select()
            .from(boardSoundsTable)
            .where(
              and(
                eq(boardSoundsTable.boardId, boardId),
                eq(boardSoundsTable.shortcut, values.shortcut),
              ),
            );
          if (existing && existing.soundId !== soundId)
            throw new TRPCError({
              code: "CONFLICT",
              message: "That shortcut is already assigned.",
            });
        }
        const [pad] = await tx
          .update(boardSoundsTable)
          .set(values)
          .where(
            and(
              eq(boardSoundsTable.boardId, boardId),
              eq(boardSoundsTable.soundId, soundId),
            ),
          )
          .returning();
        if (!pad)
          throw new TRPCError({ code: "NOT_FOUND", message: "Pad not found." });
        return { success: true };
      });
    }),
  removeSound: protectedProcedure
    .input(PadIdentity)
    .mutation(async ({ ctx, input }) => {
      await ownedBoard(input.boardId, ctx.user.id);
      await getDb()
        .delete(boardSoundsTable)
        .where(
          and(
            eq(boardSoundsTable.boardId, input.boardId),
            eq(boardSoundsTable.soundId, input.soundId),
          ),
        );
      return { success: true };
    }),
});
