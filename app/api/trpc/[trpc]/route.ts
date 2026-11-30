import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "@/server/api/root";
import { createTRPCContext } from "@/server/api/trpc";

export const runtime = "nodejs";

function handler(request: Request) {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: request,
    router: appRouter,
    createContext: createTRPCContext,
    onError({ error, path }) {
      if (error.code !== "INTERNAL_SERVER_ERROR") return;
      // The client only sees a generic message, so log the real cause here
      // (for example a dead Supabase project or a wrong DATABASE_URL).
      // Never log the connection string itself.
      const cause =
        (error.cause as { cause?: Error } | undefined)?.cause ??
        error.cause ??
        error;
      const message = String((cause as Error).message ?? cause).replace(
        /postgres(ql)?:\/\/\S+/gi,
        "postgres://***",
      );
      console.error(`[trpc] ${path ?? "?"} failed: ${message}`);
    },
  });
}

export { handler as GET, handler as POST };
