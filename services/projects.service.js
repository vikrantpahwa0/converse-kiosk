
import db from "../database/index.js";

import {
  successMessages,
  failureMessages,
  validationMessages,
} from "../constants/messages.js";

import { codes } from "../constants/codes.js";
import { saveBase64Image, saveBase64Video } from "../utils/saveBase64Image.js";

const {
  PROJECT, GALLERY_CATEGORY, GALLERY_IMAGE, GALLERY_VIDEO,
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
        body.thumbnail = imageUrl;
    }
  let project;
  if (id) {
    project = await PROJECT.findByPk(id);
    if (!project) {
      throw new Error(failureMessages.project_NOT_FOUND);
    }
    await project.update(body);
  } else {
    project = await PROJECT.create({is_active:true,...body});
  } 
  return project;
};

const handleImages = async (images, galleryCategoryId)=> {
    
    const existingImages = images.filter((img) => img.id);
    const newImages = images.filter((img) => !img.id && img.base64String);

    const currentImages = await GALLERY_IMAGE.findAll({
      where: { gallery_category_id: galleryCategoryId },
      attributes: ["id"],
    });

    const currentImageIds = currentImages.map((img) => img.id);
    const requestedImageIds = existingImages.map((img) => img.id);
    const imagesToRemove = currentImageIds.filter(
      (id) => !requestedImageIds.includes(id),
    );
    if (imagesToRemove.length > 0) {
      await GALLERY_IMAGE.destroy({
        where: {
          gallery_category_id: galleryCategoryId,
          id: imagesToRemove,
        },
      });
    }
    const createdImages = [];
    for (let i = 0; i < newImages.length; i++) {
      const { base64String } = newImages[i];
      const imagePath = await saveBase64Image(base64String);

      const imageRecord = await GALLERY_IMAGE.create({
        gallery_category_id: galleryCategoryId,
        path: imagePath,
        display_order: existingImages.length + i,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

      createdImages.push({
        id: imageRecord.id,
        path: imagePath,
      });
    }
    for (let i = 0; i < existingImages.length; i++) {
      const { id: imageId } = existingImages[i];
      await GALLERY_IMAGE.update(
        { display_order: i, updated_at: new Date() },
        {
          where: {
            gallery_category_id: galleryCategoryId,
            id: imageId,
          },
        },
      );
    }

    const allImageIds = [
      ...requestedImageIds,
      ...createdImages.map((img) => img.id),
    ];
    const finalImages = await GALLERY_IMAGE.findAll({
      where: {
        id: allImageIds,
        gallery_category_id: galleryCategoryId,
        is_active: true,
      },
      attributes: ["id", "path", "display_order"],
      order: [["display_order", "ASC"]],
    });

    return finalImages;
  }

  const handleVideos = async (videos, galleryCategoryId)=> {
    
    const existingVideos = videos.filter((video) => video.id);
    const newVideos = videos.filter((video) => !video.id);

    const currentVideos = await GALLERY_VIDEO.findAll({
      where: { gallery_category_id: galleryCategoryId },
      attributes: ["id"],
    });

    const currentVideoIds = currentVideos.map((video) => video.id);
    const requestedVideoIds = existingVideos.map((video) => video.id);
    const videosToRemove = currentVideoIds.filter(
      (id) => !requestedVideoIds.includes(id),
    );

    if (videosToRemove.length > 0) {
      await GALLERY_VIDEO.destroy({
        where: {
          gallery_category_id: galleryCategoryId,
          id: videosToRemove,
        },
      });
    }

    const createdVideos = [];
    for (let i = 0; i < newVideos.length; i++) {
      const video = newVideos[i];
      const videoData = {
        gallery_category_id: galleryCategoryId,
        display_order: existingVideos.length + i,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };

      if (video.url) {
        videoData.url = video.url;
      } else if (video.file && video.file.startsWith("data:video")) {
        videoData.url = await saveBase64Video(video.file, "gallery_videos");
      }

      if (video.thumbnail && video.thumbnail.startsWith("data:image")) {
        videoData.thumbnail = await saveBase64Image(video.thumbnail);
      }

      const videoRecord = await GALLERY_VIDEO.create(videoData);
      createdVideos.push(videoRecord);
    }
    for (let i = 0; i < existingVideos.length; i++) {
      const { id: videoId } = existingVideos[i];
      await GALLERY_VIDEO.update(
        { display_order: i, updated_at: new Date() },
        {
          where: {
            gallery_category_id: galleryCategoryId,
            id: videoId,
          },
        },
      );
    }

    const allVideoIds = [
      ...requestedVideoIds,
      ...createdVideos.map((video) => video.id),
    ];
    const finalVideos = await GALLERY_VIDEO.findAll({
      where: {
        id: allVideoIds,
        gallery_category_id: galleryCategoryId,
        is_active: true,
      },
      attributes: ["id", "url", "thumbnail", "display_order"],
      order: [["display_order", "ASC"]],
    });

    return finalVideos;
  }

  export const createUpdateGalleryCategory = async (body)=> {
    const { id, project_id, name, media_type, media, is_active = true } = body;

    let category;

    if (id) {
      category = await GALLERY_CATEGORY.findByPk(id);
      if (!category) {
        throw new Error("Gallery category not found");
      }

      await category.update({
        project_id: project_id || category.project_id,
        name: name || category.name,
        media_type: media_type || category.media_type,
        is_active: is_active !== undefined ? is_active : category.is_active,
        updated_at: new Date(),
      });
    } else {
      category = await GALLERY_CATEGORY.create({
        project_id,
        name,
        media_type,
        is_active: is_active !== undefined ? is_active : true,
        created_at: new Date(),
        updated_at: new Date(),
      });
    }

    if (media !== undefined && media !== null) {
      if (!Array.isArray(media) || media.length === 0) {
        if (category.media_type === "image") {
          await GALLERY_IMAGE.destroy({
            where: { gallery_category_id: category.id },
          });
        } else if (category.media_type === "video") {
          await GALLERY_VIDEO.destroy({
            where: { gallery_category_id: category.id },
          });
        }
      } else {
        if (category.media_type === "image") {
          await handleImages(media, category.id);
        } else if (category.media_type === "video") {
          await handleVideos(media, category.id);
        }
      }
    }

    const completeCategory = await GALLERY_CATEGORY.findByPk(category.id, {
      include: [
        {
          model: GALLERY_IMAGE,
          as: "images",
          where: { is_active: true },
          required: false,
          order: [["display_order", "ASC"]],
        },
        {
          model: GALLERY_VIDEO,
          as: "videos",
          where: { is_active: true },
          required: false,
          order: [["display_order", "ASC"]],
        },
        {
          model: PROJECT,
          as: "project",
          attributes: ["id", "name"],
        },
      ],
    });

    const response = {
      id: completeCategory.id,
      project_id: completeCategory.project_id,
      project_name: completeCategory.project?.name,
      gallery_category_name: completeCategory.name,
      media_type: completeCategory.media_type,
      is_active: completeCategory.is_active,
      created_at: completeCategory.created_at,
      updated_at: completeCategory.updated_at,
    };

    if (completeCategory.media_type === "image") {
      response.images = completeCategory.images || [];
    } else {
      response.videos = completeCategory.videos || [];
    }

    return response;
  }

  /**
   * Delete gallery category (soft delete)
   */
  export const deleteGalleryCategory = async (id)=> {
    const category = await GALLERY_CATEGORY.findByPk(id);
    if (!category) {
      throw new Error("Gallery category not found");
    }

    await category.update({
      is_active: false,
      updated_at: new Date(),
    });

    await GALLERY_IMAGE.update(
      { is_active: false, updated_at: new Date() },
      { where: { gallery_category_id: id } }
    );

    await GALLERY_VIDEO.update(
      { is_active: false, updated_at: new Date() },
      { where: { gallery_category_id: id } }
    );

    return { success: true, message: "Gallery category deleted successfully" };
  }

  export const getAllGalleryCategories = async () => {
  const categories = await GALLERY_CATEGORY.findAll({
    where: {
      is_active: true,
    },
    include: [
      {
        model: GALLERY_IMAGE,
        as: "images",
        where: { is_active: true },
        required: false,
        order: [["display_order", "ASC"]],
      },
      {
        model: GALLERY_VIDEO,
        as: "videos",
        where: { is_active: true },
        required: false,
        order: [["display_order", "ASC"]],
      },
      {
        model: PROJECT,
        as: "project",
        attributes: ["id", "name"],
      },
    ],
    order: [["created_at", "DESC"]],
  });

  // Format response - use .toJSON() to get plain object
  return categories.map((category) => {
    const plainCategory = category.toJSON();
    
    return {
      id: plainCategory.id,
      project_id: plainCategory.project_id,
      project_name: plainCategory.project?.name,
      gallery_category_name: plainCategory.name,
      media_type: plainCategory.media_type,
      is_active: plainCategory.is_active,
      created_at: plainCategory.created_at,
      updated_at: plainCategory.updated_at,
      images: plainCategory.media_type === "image" ? plainCategory.images || [] : [],
      videos: plainCategory.media_type === "video" ? plainCategory.videos || [] : [],
      media_count: plainCategory.media_type === "image" 
        ? (plainCategory.images || []).length 
        : (plainCategory.videos || []).length,
    };
  });
};