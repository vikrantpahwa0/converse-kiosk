// src/models/gallery-video.js
import { DataTypes } from "sequelize";

export default (sequelize) => {
  const GalleryVideo = sequelize.define(
    "GalleryVideo",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      gallery_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: "Reference to gallery category",
      },

      url: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "URL to the video (YouTube, Vimeo, or hosted file)",
      },

      thumbnail: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: "Path or URL to the video thumbnail",
      },

      display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: "Order of display within the category",
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: "Whether the video is active",
      },

      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },

      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "gallery_videos",
      timestamps: false,
    },
  );

  GalleryVideo.associate = (models) => {
    GalleryVideo.belongsTo(models.GalleryCategory, {
      foreignKey: "gallery_category_id",
      as: "category",
    });
  };

  return GalleryVideo;
};