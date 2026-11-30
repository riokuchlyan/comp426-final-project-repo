import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import {
  createSupabaseServerClient,
  isConfigured,
} from "@/utils/supabase/clients/server";

export async function createTRPCContext() {
  if (!isConfigured()) return { user: null, supabase: null };
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { user, supabase };
}

// Input validation failures otherwise reach the page as a raw JSON array.
function validationMessage(error: ZodError) {
  const issue = error.issues[0];
  const field = String(issue?.path[0] ?? "input");
  if (field === "boardId") return "This board is private or no longer exists.";
  if (field === "soundId") return "Sound not found.";
  return `Check the ${field} field and try again.`;
}

const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      message:
        error.code === "INTERNAL_SERVER_ERROR"
          ? "Something went wrong. Please try again."
          : error.cause instanceof ZodError
            ? validationMessage(error.cause)
            : shape.message,
    };
  },
});
export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user || !ctx.supabase)
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Log in to continue.",
    });
  return next({ ctx: { user: ctx.user, supabase: ctx.supabase } });
});
