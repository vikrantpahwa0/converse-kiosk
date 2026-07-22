// migrations/xxxx-create-project-inventory-tables.js
export default {
  async up(queryInterface, Sequelize) {
    // 1. Create projects_inventory table
    await queryInterface.createTable("projects_inventory", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      project_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "projects",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      tower_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });

    // 2. Create projects_inventory_units table
    await queryInterface.createTable("projects_inventory_units", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      inventory_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "projects_inventory",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });

    // 3. Add indexes
    await queryInterface.addIndex("projects_inventory", ["project_id"]);
    await queryInterface.addIndex("projects_inventory", ["is_active"]);
    await queryInterface.addIndex("projects_inventory_units", ["inventory_id"]);
    await queryInterface.addIndex("projects_inventory_units", ["is_active"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("projects_inventory_units");
    await queryInterface.dropTable("projects_inventory");
  },
};