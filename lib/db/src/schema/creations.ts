import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";

export interface BandSettingsJson {
  visible: boolean;
  color: string;
  blackPoint: number;
  gamma: number;
  whitePoint: number;
  opacity: number;
}

export interface LabSettingsJson {
  low: BandSettingsJson;
  medium: BandSettingsJson;
  high: BandSettingsJson;
  smoothing: number;
  blendMode: string;
  colorizeEnabled: boolean;
}

export const creationsTable = pgTable("creations", {
  id: serial("id").primaryKey(),
  targetSlug: text("target_slug").notNull(),
  targetName: text("target_name").notNull(),
  title: text("title").notNull(),
  explorerName: text("explorer_name").notNull(),
  hypothesis: text("hypothesis"),
  observations: text("observations"),
  paletteName: text("palette_name").notNull(),
  settings: jsonb("settings").$type<LabSettingsJson>().notNull(),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const missionProgressTable = pgTable("mission_progress", {
  id: serial("id").primaryKey(),
  targetSlug: text("target_slug").notNull(),
  explorerName: text("explorer_name").notNull(),
  quizPassed: boolean("quiz_passed").notNull().default(false),
  completedAt: timestamp("completed_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type CreationRow = typeof creationsTable.$inferSelect;
export type NewCreationRow = typeof creationsTable.$inferInsert;
export type MissionProgressRow = typeof missionProgressTable.$inferSelect;
