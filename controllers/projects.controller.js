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