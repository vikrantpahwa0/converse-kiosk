// src/models/gallery-category.js
import { DataTypes } from "sequelize";

export default (sequelize) => {
  const GalleryCategory = sequelize.define(
    "GalleryCategory",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      project_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: "Reference to the project",
      },

      name: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "Category name (e.g., Exterior, Interior, Promotional)",
      },

      media_type: {
        type: DataTypes.ENUM("image", "video"),
        allowNull: false,
        defaultValue: "image",
        comment: "Type of media in this category",
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: "Whether the category is active",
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
      tableName: "gallery_categories",
      timestamps: false,
    },
  );

  GalleryCategory.associate = (models) => {
    GalleryCategory.belongsTo(models.Project, {
      foreignKey: "project_id",
      as: "project",
    });

    GalleryCategory.hasMany(models.GalleryImage, {
      foreignKey: "gallery_category_id",
      as: "images",
    });

    GalleryCategory.hasMany(models.GalleryVideo, {
      foreignKey: "gallery_category_id",
      as: "videos",
    });
  };

  return GalleryCategory;
};