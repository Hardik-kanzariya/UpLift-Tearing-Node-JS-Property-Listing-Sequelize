const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db.config");
const User = require("./User");

class OTP extends Model {}

OTP.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    otp: { type: DataTypes.STRING, allowNull: false },
    purpose: { type: DataTypes.STRING, allowNull: false }, // e.g. "verify_email", "reset_password"
  },
  {
    sequelize,
    modelName: "OTP",
    tableName: "otp",
    timestamps: true, // add createdAt & updatedAt
    underscored: true,
  }
);

// Relation → ek OTP ek User na hoy
OTP.belongsTo(User, { foreignKey: "userId" });

module.exports = OTP;
