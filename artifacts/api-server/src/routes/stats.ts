import { Router, type IRouter } from "express";
import { db, creationsTable, missionProgressTable } from "@workspace/db";
import { RecordMissionCompletionBody } from "@workspace/api-zod";
import { COSMIC_TARGETS, findTargetBySlug } from "../data/targets";

const router: IRouter = Router();

async function computeLabStats() {
  const [creations, completions] = await Promise.all([
    db.select().from(creationsTable),
    db.select().from(missionProgressTable),
  ]);

  const totalCreations = creations.length;
  const totalLikes = creations.reduce((sum, c) => sum + c.likes, 0);

  const completedSet = new Set<string>();
  for (const row of completions) {
    completedSet.add(row.targetSlug);
  }
  const completedTargetSlugs = Array.from(completedSet);

  const paletteCounts = new Map<string, number>();
  for (const c of creations) {
    paletteCounts.set(c.paletteName, (paletteCounts.get(c.paletteName) ?? 0) + 1);
  }
  let topPalette = "NASA Classic RGB";
  let topCount = 0;
  for (const [name, count] of paletteCounts.entries()) {
    if (count > topCount) {
      topPalette = name;
      topCount = count;
    }
  }

  const badgesEarned: string[] = [];
  if (totalCreations >= 1) badgesEarned.push("First Light");
  if (completedTargetSlugs.includes("cas-a"))
    badgesEarned.push("Supernova Sleuth");
  if (completedTargetSlugs.length >= 3) badgesEarned.push("Chandra Explorer");
  if (completedTargetSlugs.length >= COSMIC_TARGETS.length)
    badgesEarned.push("Master Astro-Imager");
  if (totalLikes >= 5) badgesEarned.push("Star Gazer Favorite");

  return {
    totalCreations,
    totalLikes,
    targetsCount: COSMIC_TARGETS.length,
    completedTargetSlugs,
    topPalette,
    badgesEarned,
  };
}

router.get("/stats", async (req, res) => {
  try {
    const stats = await computeLabStats();
    res.json(stats);
  } catch (err) {
    req.log.error({ err }, "Failed to compute lab stats");
    res.status(500).json({ error: "Failed to load lab stats" });
  }
});

router.post("/progress/complete", async (req, res) => {
  try {
    const parsed = RecordMissionCompletionBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid mission completion payload" });
      return;
    }

    const target = findTargetBySlug(parsed.data.targetSlug);
    if (!target) {
      res.status(400).json({ error: "Unknown cosmic target" });
      return;
    }

    await db.insert(missionProgressTable).values({
      targetSlug: target.slug,
      explorerName: parsed.data.explorerName.trim(),
      quizPassed: parsed.data.quizPassed,
    });

    const stats = await computeLabStats();
    res.json(stats);
  } catch (err) {
    req.log.error({ err }, "Failed to record mission completion");
    res.status(500).json({ error: "Failed to record mission completion" });
  }
});

export default router;
