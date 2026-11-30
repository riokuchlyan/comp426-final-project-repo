# SoundBite

A meme soundboard with personal sound libraries, reusable audio clips, custom pads, keyboard shortcuts, and public sharing.

Built with Next.js, TypeScript, tRPC, Drizzle, Tailwind, and Supabase. The project follows the A05 folder structure and backend approach with a custom sampler-inspired interface.

## Getting started

Use Node 22 or newer. Create `.env.local` using `.env.example` and complete the Supabase setup described in `SUPABASE_SETUP.md` in the parent project folder.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The playground works without account configuration. Saved boards, accounts, and sound uploads require Supabase.

## Troubleshooting: "the database isn't working"

Saved boards, accounts and uploads fail with "Something went wrong" when the Supabase values in `.env.local` point at a project that no longer exists, is paused, or has not had the setup SQL run. The server terminal now prints the real cause (`[trpc] <route> failed: ...`):

- `tenant/user ... not found` or `ENOTFOUND`: the project ref is dead or wrong. Check that the URL in `NEXT_PUBLIC_SUPABASE_URL` opens in a browser, and restore the project if it is paused.
- `relation "boards" does not exist`: run the setup SQL once (section 2 of `SUPABASE_SETUP.md`).
- `Database is not configured`: `DATABASE_URL` is missing. Restart `npm run dev` after editing `.env.local`.

## Before submitting

```sh
npm run lint
npm run typecheck
npm run build
```

Follow the manual checks in the setup guide, including registration, uploads, private/public sharing, keyboard playback, and mobile layout. Deploy the final application on Vercel.

## Project structure

| Folder          | Contents                                         |
| --------------- | ------------------------------------------------ |
| `app`           | Pages and HTTP handlers                          |
| `components`    | Soundboard, forms, and shared UI                 |
| `server/api`    | tRPC routers and authentication checks           |
| `server/db`     | Typed Drizzle schema and connection to Supabase  |
| `server/models` | Input validation and shared types                |
| `utils`         | Supabase clients, tRPC client, and audio helpers |
| `data`          | Playground sound metadata                        |
| `styles`        | Custom application theme                         |
| `public/sounds` | Eight original synthesized demo effects          |

The database is created and managed directly in Supabase. There is no local database or migration runner.

The proposal, schema/API documentation, and setup guide are in the parent project folder. No third-party meme recordings are bundled; users upload their own clips.
