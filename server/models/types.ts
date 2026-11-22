import type { colors } from "./inputs";

export type PadColor = (typeof colors)[number];

export type SoundPad = {
  soundId: string;
  label: string;
  emoji: string;
  color: PadColor;
  shortcut: string | null;
  volume: number;
  duration: number;
  position: number;
  url: string;
};

export type BoardSummary = {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  isPublic: boolean;
  createdAt: Date;
  soundCount: number;
  ownerName: string;
};
