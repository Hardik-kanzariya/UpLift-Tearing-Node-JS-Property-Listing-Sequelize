const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db.config");
const User = require("./user.model");
const Property = require("./property.model");

class Wishlist extends Model {}

Wishlist.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    propertyId: { type: DataTypes.INTEGER, allowNull: false },
  },
  {
    sequelize,
    modelName: "Wishlist",
    tableName: "wishlist",
    timestamps: true,
    underscored: true,
    createdAt: "created_at",
    updatedAt: false, // wishlist usually doesn’t need updated_at
  }
);

// Associations
Wishlist.belongsTo(User, { foreignKey: "userId", as: "user" });
Wishlist.belongsTo(Property, { foreignKey: "propertyId", as: "property" });

module.exports = Wishlist;
