// src/models/gallery-image.js
import { DataTypes } from "sequelize";

export default (sequelize) => {
  const GalleryImage = sequelize.define(
    "GalleryImage",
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

      path: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "Path or URL to the image",
      },

      display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: "Order of display within the category",
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: "Whether the image is active",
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
      tableName: "gallery_images",
      timestamps: false,
    },
  );

  GalleryImage.associate = (models) => {
    GalleryImage.belongsTo(models.GalleryCategory, {
      foreignKey: "gallery_category_id",
      as: "category",
    });
  };

  return GalleryImage;
};