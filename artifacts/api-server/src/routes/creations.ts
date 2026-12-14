import { Router, type IRouter } from "express";
import { desc, eq, sql } from "drizzle-orm";
import { db, creationsTable } from "@workspace/db";
import {
  CreateCreationBody,
  DeleteCreationParams,
  GetCreationParams,
  LikeCreationParams,
  ListCreationsQueryParams,
} from "@workspace/api-zod";
import { findTargetBySlug } from "../data/targets";

const router: IRouter = Router();

function serializeCreation(row: typeof creationsTable.$inferSelect) {
  return {
    id: row.id,
    targetSlug: row.targetSlug,
    targetName: row.targetName,
    title: row.title,
    explorerName: row.explorerName,
    hypothesis: row.hypothesis ?? null,
    observations: row.observations ?? null,
    paletteName: row.paletteName,
    settings: row.settings,
    likes: row.likes,
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/creations", async (req, res) => {
  try {
    const parsed = ListCreationsQueryParams.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid query parameters" });
      return;
    }

    const rows = parsed.data.targetSlug
      ? await db
          .select()
          .from(creationsTable)
          .where(eq(creationsTable.targetSlug, parsed.data.targetSlug))
          .orderBy(desc(creationsTable.createdAt))
      : await db
          .select()
          .from(creationsTable)
          .orderBy(desc(creationsTable.createdAt));

    res.json(rows.map(serializeCreation));
  } catch (err) {
    req.log.error({ err }, "Failed to list creations");
    res.status(500).json({ error: "Failed to load creations" });
  }
});

router.post("/creations", async (req, res) => {
  try {
    const parsed = CreateCreationBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid creation data" });
      return;
    }

    const target = findTargetBySlug(parsed.data.targetSlug);
    if (!target) {
      res.status(400).json({ error: "Unknown cosmic target" });
      return;
    }

    const [created] = await db
      .insert(creationsTable)
      .values({
        targetSlug: target.slug,
        targetName: target.name,
        title: parsed.data.title.trim(),
        explorerName: parsed.data.explorerName.trim(),
        hypothesis: parsed.data.hypothesis?.trim() || null,
        observations: parsed.data.observations?.trim() || null,
        paletteName: parsed.data.paletteName,
        settings: parsed.data.settings,
      })
      .returning();

    res.status(201).json(serializeCreation(created));
  } catch (err) {
    req.log.error({ err }, "Failed to save creation");
    res.status(500).json({ error: "Failed to save creation" });
  }
});

router.get("/creations/:id", async (req, res) => {
  try {
    const parsed = GetCreationParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success || Number.isNaN(parsed.data.id)) {
      res.status(400).json({ error: "Invalid creation id" });
      return;
    }

    const [row] = await db
      .select()
      .from(creationsTable)
      .where(eq(creationsTable.id, parsed.data.id));

    if (!row) {
      res.status(404).json({ error: "Creation not found" });
      return;
    }

    res.json(serializeCreation(row));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch creation");
    res.status(500).json({ error: "Failed to fetch creation" });
  }
});

router.delete("/creations/:id", async (req, res) => {
  try {
    const parsed = DeleteCreationParams.safeParse({
      id: Number(req.params.id),
    });
    if (!parsed.success || Number.isNaN(parsed.data.id)) {
      res.status(400).json({ error: "Invalid creation id" });
      return;
    }

    const [deleted] = await db
      .delete(creationsTable)
      .where(eq(creationsTable.id, parsed.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Creation not found" });
      return;
    }

    res.json({ deleted: true, id: deleted.id });
  } catch (err) {
    req.log.error({ err }, "Failed to delete creation");
    res.status(500).json({ error: "Failed to delete creation" });
  }
});

router.post("/creations/:id/like", async (req, res) => {
  try {
    const parsed = LikeCreationParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success || Number.isNaN(parsed.data.id)) {
      res.status(400).json({ error: "Invalid creation id" });
      return;
    }

    const [updated] = await db
      .update(creationsTable)
      .set({ likes: sql`${creationsTable.likes} + 1` })
      .where(eq(creationsTable.id, parsed.data.id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Creation not found" });
      return;
    }

    res.json(serializeCreation(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to like creation");
    res.status(500).json({ error: "Failed to star creation" });
  }
});

export default router;
