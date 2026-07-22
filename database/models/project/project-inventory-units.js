// src/models/project-inventory-unit.js
import { DataTypes } from "sequelize";

export default (sequelize) => {
  const ProjectInventoryUnit = sequelize.define(
    "ProjectInventoryUnit",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      inventory_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: "Reference to project inventory",
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "Unit name (e.g., 1A, 2B, Penthouse, etc.)",
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: "Whether the unit is active",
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
      tableName: "projects_inventory_units",
      timestamps: false,
    },
  );

  ProjectInventoryUnit.associate = (models) => {
    ProjectInventoryUnit.belongsTo(models.ProjectInventory, {
      foreignKey: "inventory_id",
      as: "inventory",
    });
  };

  return ProjectInventoryUnit;
};