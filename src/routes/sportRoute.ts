import { Router } from "express";
import {
  getSports,
  getSportById,
  createSport,
  createSportsBulk,
  updateSport,
  deleteSport
} from "../controllers/sportController.js";

const router = Router();

router.get("/", getSports);
router.get("/:id", getSportById);
router.post("/", createSport);
router.post("/bulk", createSportsBulk);
router.put("/:id",updateSport);
router.delete("/:id",deleteSport);

export default router;
