const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db.config");
const User = require("./user.model");

class Property extends Model {}

Property.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    ownerId: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE'
    },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    address: { type: DataTypes.STRING, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
    lat: { type: DataTypes.FLOAT, allowNull: true },
    longitude: { type: DataTypes.FLOAT, allowNull: true },
    profileImage: { type: DataTypes.STRING, allowNull: true },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
    ownerReviewCount: { type: DataTypes.INTEGER, defaultValue: 0 },
    userReviewCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  {
    sequelize,
    modelName: "Property",
    tableName: "properties",
    timestamps: true,
    underscored: true,
  }
);

Property.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

module.exports = Property;
