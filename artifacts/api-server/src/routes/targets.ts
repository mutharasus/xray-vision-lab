import { Router, type IRouter } from "express";
import { GetTargetParams } from "@workspace/api-zod";
import { COSMIC_TARGETS, findTargetBySlug } from "../data/targets";

const router: IRouter = Router();

router.get("/targets", (_req, res) => {
  res.json(COSMIC_TARGETS);
});

router.get("/targets/:slug", (req, res) => {
  const parsed = GetTargetParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid target slug" });
    return;
  }
  const target = findTargetBySlug(parsed.data.slug);
  if (!target) {
    res.status(404).json({ error: "Cosmic target not found" });
    return;
  }
  res.json(target);
});

export default router;
