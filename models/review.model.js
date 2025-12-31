const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db.config");
const User = require("./user.model");
const Property = require("./property.model");

class Review extends Model {}

Review.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    propertyId: { type: DataTypes.INTEGER, allowNull: false },
    reviewerId: { type: DataTypes.INTEGER, allowNull: false },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
    },
    comment: { type: DataTypes.TEXT, allowNull: true },
    isOwner: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    sequelize,
    modelName: "Review",
    tableName: "reviews",
    timestamps: true,
    underscored: true,
  }
);

// Associations
Review.belongsTo(User, { foreignKey: "reviewerId", as: "reviewer" });
Review.belongsTo(Property, { foreignKey: "propertyId", as: "property" });

module.exports = Review;
