import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { getDb } from "@/server/db";
import { profilesTable } from "@/server/db/schema";
import { ProfileUpdate } from "@/server/models/inputs";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc";

export const profilesRouter = createTRPCRouter({
  me: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) return null;
    const [profile] = await getDb()
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.id, ctx.user.id));
    return profile ?? null;
  }),
  update: protectedProcedure
    .input(ProfileUpdate)
    .mutation(async ({ ctx, input }) => {
      const [profile] = await getDb()
        .update(profilesTable)
        .set(input)
        .where(eq(profilesTable.id, ctx.user.id))
        .returning();
      if (!profile)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Profile not found.",
        });
      return profile;
    }),
});
