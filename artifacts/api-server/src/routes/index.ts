import { Router, type IRouter } from "express";
import healthRouter from "./health";
import targetsRouter from "./targets";
import creationsRouter from "./creations";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(targetsRouter);
router.use(creationsRouter);
router.use(statsRouter);

export default router;
