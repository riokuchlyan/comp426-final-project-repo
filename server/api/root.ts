import { createTRPCRouter } from "./trpc";
import { boardsRouter } from "./routers/boards";
import { profilesRouter } from "./routers/profiles";
import { soundsRouter } from "./routers/sounds";

export const appRouter = createTRPCRouter({
  boards: boardsRouter,
  profiles: profilesRouter,
  sounds: soundsRouter,
});
export type AppRouter = typeof appRouter;
