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
      let cause: Error = error;
      while (cause.cause instanceof Error) cause = cause.cause;
      const details = {
        procedure: path,
        error: cause.name,
        code: "code" in cause ? cause.code : undefined,
      };
      console.error(`tRPC request failed ${JSON.stringify(details)}`);
    },
  });
}

export { handler as GET, handler as POST };
