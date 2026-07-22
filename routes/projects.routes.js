import express from "express";
import {
  listProjects,
  createUpdateProject,
  createUpdateGalleryCategory,
  getAllGalleryCategories,
  deleteGalleryCategory,
  createUpdateInventory,
  getAllInventories,
  getInventoryById,
  deleteInventory,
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

router.post(
  "/inventory/create-update",
  authMiddleware(roles.ADMIN),
  createUpdateInventory
);

router.get(
  "/inventory/list-all",
  authMiddleware(roles.ADMIN),
  getAllInventories
);

router.get(
  "/inventory/:id",
  authMiddleware(roles.ADMIN),
  getInventoryById
);

router.delete(
  "/inventory/:id",
  authMiddleware(roles.ADMIN),
  deleteInventory
);

export default router;
