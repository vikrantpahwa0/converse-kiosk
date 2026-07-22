import sequelize from "./db.config.js";
import UsersModel from "./models/users.js";
import VerificationsModel from "./models/verifications.js";
import refreshTokensModel from "./models/refresh-token.js";
import UserBankDetailModel from "./models/user-bank-details.js";
import configsModel from "./models/configs.js";
import Images from "./models/images.js";
import passwordResetTokensModel from "./models/password-reset-tokens.js";
import project from "./models/project/project.js";
import GalleryCategoryModel from "./models/project/project-gallery.js";
import GalleryImageModel from "./models/project/project-gallery-images.js";
import GalleryVideoModel from "./models/project/project-gallery-videos.js";
import ProjectInventoryModel from "./models/project/project-inventory.js";
import ProjectInventoryUnitModel from "./models/project/project-inventory-units.js";

// Initialize all models
const Users = UsersModel(sequelize);
const PasswordResetTokens = passwordResetTokensModel(sequelize);
const Verifications = VerificationsModel(sequelize);
const RefreshTokens = refreshTokensModel(sequelize);
const UserBankDetail = UserBankDetailModel(sequelize);
const Config = configsModel(sequelize);
const Image = Images(sequelize);
const Project = project(sequelize);
const GalleryCategory = GalleryCategoryModel(sequelize);
const GalleryImage = GalleryImageModel(sequelize);
const GalleryVideo = GalleryVideoModel(sequelize);
const ProjectInventory = ProjectInventoryModel(sequelize);
const ProjectInventoryUnit = ProjectInventoryUnitModel(sequelize);

// Create models object for associations
const models = {
  RefreshTokens,
  Users,
  Verifications,
  UserBankDetail,
  Config,
  PasswordResetTokens,
  Image,
  Project,
  GalleryCategory,
  GalleryImage,
  GalleryVideo,
  ProjectInventory,
  ProjectInventoryUnit,
};

// Call associate functions
Object.values(models).forEach((model) => {
  if (model.associate) {
    model.associate(models);
  }
});

const db = {
  sequelize,
  USERS: Users,
  VERIFICATIONS: Verifications,
  REFRESH_TOKENS: RefreshTokens,
  USER_BANK_DETAIL: UserBankDetail,
  CONFIG: Config,
  PASSWORD_RESET_TOKEN: PasswordResetTokens,
  IMAGES: Image,
  PROJECT: Project,
  GALLERY_CATEGORY: GalleryCategory,
  GALLERY_IMAGE: GalleryImage,
  GALLERY_VIDEO: GalleryVideo,
  PROJECT_INVENTORY: ProjectInventory,
  PROJECT_INVENTORY_UNIT: ProjectInventoryUnit,
};

export default db;