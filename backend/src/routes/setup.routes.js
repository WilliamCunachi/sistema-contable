import { Router } from "express";

import {
  getSetupStatus,
  createFirstAdmin
} from "../controllers/setup.controller.js";

const router = Router();

router.get("/status", getSetupStatus);

router.post("/admin", createFirstAdmin);

export default router;