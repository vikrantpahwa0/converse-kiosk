import sequelize from "./db.config.js";
import UsersModel from "./models/users.js";
import VerificationsModel from "./models/verifications.js";
import refreshTokensModel from "./models/refresh-token.js";
import UserBankDetailModel from "./models/user-bank-details.js";
import configsModel from "./models/configs.js";
import Images from "./models/images.js";
import passwordResetTokensModel from "./models/password-reset-tokens.js";
import project from "./models/project.js";

// Initialize all models
const Users = UsersModel(sequelize);
const PasswordResetTokens = passwordResetTokensModel(sequelize);
const Verifications = VerificationsModel(sequelize);
const RefreshTokens = refreshTokensModel(sequelize);
const UserBankDetail = UserBankDetailModel(sequelize);
const Config = configsModel(sequelize);
const Image = Images(sequelize);
const Project = project(sequelize);


// Create models object for associations
const models = {
  RefreshTokens,
  Users,
  Verifications,
  UserBankDetail,
  Config,
  PasswordResetTokens,
  Image,
  Project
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
  PROJECT:Project
};

export default db;
