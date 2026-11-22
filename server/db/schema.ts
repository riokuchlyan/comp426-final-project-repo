import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const profilesTable = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const boardsTable = pgTable(
  "boards",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => profilesTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").default("").notNull(),
    isPublic: boolean("is_public").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("boards_owner_idx").on(t.ownerId),
    index("boards_public_idx").on(t.isPublic, t.createdAt),
  ],
);

export const soundsTable = pgTable(
  "sounds",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => profilesTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    storagePath: text("storage_path").notNull().unique(),
    duration: real("duration").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("sounds_owner_idx").on(t.ownerId),
    check(
      "sounds_duration_check",
      sql`${t.duration} > 0 AND ${t.duration} <= 30`,
    ),
  ],
);

export const boardSoundsTable = pgTable(
  "board_sounds",
  {
    boardId: uuid("board_id")
      .notNull()
      .references(() => boardsTable.id, { onDelete: "cascade" }),
    soundId: uuid("sound_id")
      .notNull()
      .references(() => soundsTable.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    emoji: text("emoji").default("🔊").notNull(),
    color: text("color").default("lime").notNull(),
    shortcut: text("shortcut"),
    volume: real("volume").default(1).notNull(),
    position: integer("position").default(0).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.boardId, t.soundId] }),
    uniqueIndex("board_shortcut_idx").on(t.boardId, t.shortcut),
    index("board_sounds_sound_idx").on(t.soundId),
    check("pad_volume_check", sql`${t.volume} >= 0 AND ${t.volume} <= 1`),
  ],
);
