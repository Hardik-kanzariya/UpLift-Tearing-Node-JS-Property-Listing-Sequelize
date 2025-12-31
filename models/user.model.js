// const { DataTypes, Model } = require("sequelize");
// const sequelize = require("../config/db.config");
// const bcrypt = require("bcrypt");
// const { ROLES } = require("../constants");

// class User extends Model {
//   // Compare password helper
//   async comparePassword(plainPassword) {
//     return await bcrypt.compare(plainPassword, this.password);
//   }
// }

// User.init(
//   {
//     id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true,
//     },
//     username: {
//       type: DataTypes.STRING,
//       allowNull: false,
//     },
//     first_name: {
//       type: DataTypes.STRING,
//     },
//     last_name: {
//       type: DataTypes.STRING,
//     },
//     email: {
//       type: DataTypes.STRING,
//       allowNull: false,
//       unique: true,
//       validate: { isEmail: true },
//     },
//     password: {
//       type: DataTypes.STRING,
//       allowNull: false,
//     },
//     role: {
//       type: DataTypes.ENUM("admin", "owner", "user"),
//       defaultValue: ROLES.USER,
//     },
//     lastReviewedAt: {
//       type: DataTypes.DATE,
//       allowNull: true,
//       field: "lastReviewedAt", 
//     },
//     recentReviewCount: {
//       type: DataTypes.INTEGER,
//       defaultValue: 0,
//       field: "recentReviewCount",
//     },
//   },
//   {
//     sequelize,
//     modelName: "User",
//     tableName: "users",
//     timestamps: true,
//     underscored: true, 
//     hooks: {
//       beforeCreate: async (user) => {
//         if (user.username) {
//           const names = user.username.trim().split(" ");
//           user.first_name = names[0];
//           user.last_name = names.length > 1 ? names.slice(1).join(" ") : "";
//         }
//         if (user.password) {
//           user.password = await bcrypt.hash(user.password, 10);
//         }
//       },
//       beforeUpdate: async (user) => {
//         if (user.username) {
//           const names = user.username.trim().split(" ");
//           user.first_name = names[0];
//           user.last_name = names.length > 1 ? names.slice(1).join(" ") : "";
//         }
//         if (user.changed("password")) {
//           user.password = await bcrypt.hash(user.password, 10);
//         }
//       },
//     },
//   }
// );


// module.exports = User;


const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db.config");
const bcrypt = require("bcrypt");
const { ROLES } = require("../constants");

class User extends Model {
  // Compare password helper
  async comparePassword(plainPassword) {
    return await bcrypt.compare(plainPassword, this.password);
  }
}

User.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING, allowNull: false },
    first_name: { type: DataTypes.STRING },
    last_name: { type: DataTypes.STRING },
    email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM("admin", "owner", "user"), defaultValue: ROLES.USER },
    lastReviewedAt: { type: DataTypes.DATE, allowNull: true, field: "lastReviewedAt" },
    recentReviewCount: { type: DataTypes.INTEGER, defaultValue: 0, field: "recentReviewCount" },
  },
  {
    sequelize,
    modelName: "User",
    tableName: "users",
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: async (user) => {
        // Split username into first and last name if needed
        if (user.username) {
          const names = user.username.trim().split(" ");
          user.first_name = names[0];
          user.last_name = names.length > 1 ? names.slice(1).join(" ") : "";
        }
      },
      beforeUpdate: async (user) => {
        if (user.username) {
          const names = user.username.trim().split(" ");
          user.first_name = names[0];
          user.last_name = names.length > 1 ? names.slice(1).join(" ") : "";
        }
      },
    },
  }
);

module.exports = User;
