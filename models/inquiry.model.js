const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db.config");
const User = require("./user.model");    
const Property = require("./property.model");

class Inquiry extends Model {}

Inquiry.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    propertyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Property,
        key: "id",
      },
    },
    from: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
    },
    to: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
    },
    message: {
      type: DataTypes.STRING(1000),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "Inquiry",
    tableName: "inquiries",
    timestamps: true,   // createdAt, updatedAt auto handle
    underscored: true,  // snake_case columns (created_at, updated_at)
  }
);

// Associations
Inquiry.belongsTo(User, { as: "fromUser", foreignKey: "from" });
Inquiry.belongsTo(User, { as: "toUser", foreignKey: "to" });
Inquiry.belongsTo(Property, { foreignKey: "propertyId" });

module.exports = Inquiry;
