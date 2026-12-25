import { Router } from "express";
import {
  createIndividual,
  createScreening,
  getIndividualDetails,
  getIndividuals,
  getScreeningReport,
} from "../controllers/screeningController";
import { checkAuth } from "../middleware/checkAuth";

const router = Router();

// Individual Routes
router.post("/individual/create", checkAuth, createIndividual);
router.get("/individual/list", checkAuth, getIndividuals);
router.get("/individual/:id", checkAuth, getIndividualDetails);

// Screening Routes
router.post("/screening/create", checkAuth, createScreening);
router.get("/screening/:id", checkAuth, getScreeningReport);

export default router;
