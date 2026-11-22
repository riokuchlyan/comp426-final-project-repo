import { z } from "zod";

export const colors = [
  "lime",
  "pink",
  "blue",
  "peach",
  "lavender",
  "yellow",
] as const;
export const maxFileSize = 5 * 1024 * 1024;
export const audioTypes = [
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
] as const;

export const BoardIdentity = z.object({ boardId: z.string().uuid() });
export const SoundIdentity = z.object({ soundId: z.string().uuid() });
export const DraftBoard = z.object({
  name: z.string().trim().min(1).max(60),
  description: z.string().trim().max(240).default(""),
  isPublic: z.boolean().default(false),
});
export const BoardSearch = z.object({
  search: z.string().trim().max(60).default(""),
  page: z.number().int().min(0).max(1000).default(0),
});
export const UploadRequest = z.object({
  fileName: z.string().min(1).max(200),
  contentType: z.enum(audioTypes),
  size: z.number().int().positive().max(maxFileSize),
});
export const DraftSound = z.object({
  name: z.string().trim().min(1).max(60),
  storagePath: z.string().max(200),
  duration: z.number().positive().max(30),
});
export const PadSettings = z.object({
  label: z.string().trim().min(1).max(30),
  emoji: z.string().trim().min(1).max(12),
  color: z.enum(colors),
  shortcut: z
    .string()
    .regex(/^[a-z0-9]$/)
    .nullable(),
  volume: z.number().min(0).max(1),
});
export const PadIdentity = BoardIdentity.merge(SoundIdentity);
export const UpdatePad = PadIdentity.merge(PadSettings);
export const ProfileUpdate = z.object({
  name: z.string().trim().min(1).max(40),
});
