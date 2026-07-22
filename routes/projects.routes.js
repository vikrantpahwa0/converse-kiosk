import express from "express";
import {
  listProjects,
  createUpdateProject,
  createUpdateGalleryCategory,
  getAllGalleryCategories,
  deleteGalleryCategory,
} from "../controllers/projects.controller.js";
import {authMiddleware} from "../middlewares/permissions.js";
import { roles } from "../constants/codes.js";

const router = express.Router();

router.post("/create-update", authMiddleware(roles.ADMIN), createUpdateProject);
router.get("/list-projects", listProjects);

router.post(
  "/gallery-category/create-update",
  authMiddleware(roles.ADMIN),
  createUpdateGalleryCategory
);

router.delete(
  "/gallery-category/:id",
  authMiddleware(roles.ADMIN),
  deleteGalleryCategory
);

router.get(
  "/gallery-category/list-all",
  authMiddleware(roles.ADMIN),
  getAllGalleryCategories
);

export default router;
