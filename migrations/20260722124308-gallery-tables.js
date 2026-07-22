// migrations/xxxx-create-gallery-tables.js
export default {
  async up(queryInterface, Sequelize) {
    // 1. Create gallery_categories table
    await queryInterface.createTable("gallery_categories", {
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
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      media_type: {
        type: Sequelize.ENUM("image", "video"),
        allowNull: false,
        defaultValue: "image",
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

    // 2. Create gallery_images table
    await queryInterface.createTable("gallery_images", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      gallery_category_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "gallery_categories",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      path: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      display_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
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

    // 3. Create gallery_videos table
    await queryInterface.createTable("gallery_videos", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      gallery_category_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "gallery_categories",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      url: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      thumbnail: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      display_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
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

    // 4. Add indexes for better performance
    await queryInterface.addIndex("gallery_categories", ["project_id"]);
    await queryInterface.addIndex("gallery_categories", ["is_active"]);
    await queryInterface.addIndex("gallery_images", ["gallery_category_id"]);
    await queryInterface.addIndex("gallery_images", ["is_active"]);
    await queryInterface.addIndex("gallery_images", ["display_order"]);
    await queryInterface.addIndex("gallery_videos", ["gallery_category_id"]);
    await queryInterface.addIndex("gallery_videos", ["is_active"]);
    await queryInterface.addIndex("gallery_videos", ["display_order"]);
  },

  async down(queryInterface) {
    // Drop tables in reverse order to handle foreign key constraints
    await queryInterface.dropTable("gallery_videos");
    await queryInterface.dropTable("gallery_images");
    await queryInterface.dropTable("gallery_categories");
    
    // Drop ENUM type (optional - only if you want to clean up)
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_gallery_categories_media_type";');
  },
};