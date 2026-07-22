// src/models/project-inventory.js
import { DataTypes } from "sequelize";

export default (sequelize) => {
  const ProjectInventory = sequelize.define(
    "ProjectInventory",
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
      tower_name: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "Tower/Building name",
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: "Whether the inventory is active",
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
      tableName: "projects_inventory",
      timestamps: false,
    },
  );

  ProjectInventory.associate = (models) => {
    ProjectInventory.belongsTo(models.Project, {
      foreignKey: "project_id",
      as: "project",
    });

    ProjectInventory.hasMany(models.ProjectInventoryUnit, {
      foreignKey: "inventory_id",
      as: "units",
    });
  };

  return ProjectInventory;
};