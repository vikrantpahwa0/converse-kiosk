import express from "express";
import {
  listProjects,
  createUpdateProject,
} from "../controllers/projects.controller.js";
import {authMiddleware} from "../middlewares/permissions.js";
import { roles } from "../constants/codes.js";

const router = express.Router();

router.post("/create-update", authMiddleware(roles.ADMIN), createUpdateProject);
router.get("/list-projects", listProjects);

export default router;
