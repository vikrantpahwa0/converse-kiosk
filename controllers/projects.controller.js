import * as projectService from "../services/projects.service.js";
import { successResponse, errorResponse } from "../constants/response.js";
import {
  httpCodes,
  failureMessages,
  successMessages,
} from "../constants/messages.js";

export const listProjects = async (req, res) => {
  try {
    const user = await projectService.listProjects();
    return successResponse(
      res,
      user,
      successMessages.PROJECTS_FETCHED,
      httpCodes.SUCCESS,
    );
  } catch (err) {
    return errorResponse(res, err.message, httpCodes.BAD_REQUEST, err);
  }
};

export const createUpdateProject = async (req, res) => {
  try {
    await projectService.createUpdateProject(req.body);
    return successResponse(
      res,
      {},
      successMessages.PROJECT_UPDATED,
      httpCodes.CREATED,
    );
  } catch (err) {
    return errorResponse(res, err.message, httpCodes.BAD_REQUEST, err);
  }
};

export const createUpdateGalleryCategory = async (req, res) => {
  try {
    const result = await projectService.createUpdateGalleryCategory(req.body);
    
    return successResponse(
      res,
      result,
      result.id 
        ? successMessages.GALLERY_CATEGORY_UPDATED 
        : successMessages.GALLERY_CATEGORY_CREATED,
      httpCodes.CREATED,
    );
  } catch (err) {
    return errorResponse(
      res, 
      err.message || failureMessages.GALLERY_CATEGORY_SAVE_FAILED, 
      httpCodes.BAD_REQUEST, 
      err
    );
  }
};

export const getAllGalleryCategories = async (req, res) => {
  try {
    const categories = await projectService.getAllGalleryCategories();
    
    return successResponse(
      res,
      categories,
      successMessages.GALLERY_CATEGORIES_FETCHED,
      httpCodes.SUCCESS,
    );
  } catch (err) {
    return errorResponse(
      res, 
      err.message || failureMessages.GALLERY_CATEGORIES_FETCH_FAILED, 
      httpCodes.BAD_REQUEST, 
      err
    );
  }
};

export const deleteGalleryCategory = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return errorResponse(
        res,
        failureMessages.GALLERY_CATEGORY_ID_REQUIRED,
        httpCodes.BAD_REQUEST,
      );
    }
    
    const result = await projectService.deleteGalleryCategory(id);
    
    return successResponse(
      res,
      result,
      successMessages.GALLERY_CATEGORY_DELETED,
      httpCodes.SUCCESS,
    );
  } catch (err) {
    return errorResponse(
      res, 
      err.message || failureMessages.GALLERY_CATEGORY_DELETE_FAILED, 
      httpCodes.BAD_REQUEST, 
      err
    );
  }
};

export const createUpdateInventory = async (req, res) => {
  try {
    const result = await projectService.createUpdateInventory(req.body);
    return successResponse(
      res,
      result,
      result.id 
        ? successMessages.INVENTORY_UPDATED 
        : successMessages.INVENTORY_CREATED,
      httpCodes.CREATED,
    );
  } catch (err) {
    return errorResponse(
      res,
      err.message || failureMessages.INVENTORY_SAVE_FAILED,
      httpCodes.BAD_REQUEST,
      err
    );
  }
};

export const getAllInventories = async (req, res) => {
  try {
    const inventories = await projectService.getAllInventories();
    return successResponse(
      res,
      inventories,
      successMessages.INVENTORIES_FETCHED,
      httpCodes.SUCCESS,
    );
  } catch (err) {
    return errorResponse(
      res,
      err.message || failureMessages.INVENTORIES_FETCH_FAILED,
      httpCodes.BAD_REQUEST,
      err
    );
  }
};

export const getInventoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const inventory = await projectService.getInventoryById(id);
    
    if (!inventory) {
      return errorResponse(
        res,
        failureMessages.INVENTORY_NOT_FOUND,
        httpCodes.NOT_FOUND,
      );
    }
    
    return successResponse(
      res,
      inventory,
      successMessages.INVENTORY_FETCHED,
      httpCodes.SUCCESS,
    );
  } catch (err) {
    return errorResponse(
      res,
      err.message || failureMessages.INVENTORY_FETCH_FAILED,
      httpCodes.BAD_REQUEST,
      err
    );
  }
};

export const deleteInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await projectService.deleteInventory(id);
    return successResponse(
      res,
      result,
      successMessages.INVENTORY_DELETED,
      httpCodes.SUCCESS,
    );
  } catch (err) {
    return errorResponse(
      res,
      err.message || failureMessages.INVENTORY_DELETE_FAILED,
      httpCodes.BAD_REQUEST,
      err
    );
  }
};