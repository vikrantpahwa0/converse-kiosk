import { DataTypes } from "sequelize";

export default (sequelize) => {
  const Project = sequelize.define(
    "Project",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      name: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "Project name",
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Project description",
      },

      location: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: "Google Maps URL for project location",
      },

      thumbnail: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "URL to project thumbnail image",
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: "Whether the project is active and visible",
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
      tableName: "projects",
      timestamps: false,
    },
  );

  // Add associations if needed in the future
  Project.associate = (models) => {
    // Example: Project.hasMany(models.ProjectImages, { foreignKey: "project_id", as: "images" });
    // Example: Project.belongsTo(models.User, { foreignKey: "created_by", as: "creator" });
  };

  return Project;
};