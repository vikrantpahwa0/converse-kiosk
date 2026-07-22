
import db from "../database/index.js";

import {
  successMessages,
  failureMessages,
  validationMessages,
} from "../constants/messages.js";

import { codes } from "../constants/codes.js";
import { saveBase64Image } from "../utils/saveBase64Image.js";

const {
  PROJECT
} = db; 

export const listProjects = async () => {
  return await PROJECT.findAll({
  where: {
    is_active: true
  }
});
};

export const createUpdateProject = async (body) => {
  const {thumbnail, id} = body
  if (
      thumbnail &&
      thumbnail.startsWith("data:image")
    ) {
        const imageUrl = await saveBase64Image(
          thumbnail
        );
        body.thumbnail = imageUrl; // Replace base64 with URL
    }
  let project;
  if (id) {
    // Update existing project
    project = await PROJECT.findByPk(id);
    if (!project) {
      throw new Error(failureMessages.project_NOT_FOUND);
    }
    await project.update(body);
  } else {
    // Create new project
    project = await PROJECT.create({is_active:true,...body});
  } 
  return project;
};
