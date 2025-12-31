require("dotenv").config();
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
    process.env.DB_NAME, 
    process.env.DB_USER, 
    process.env.DB_PASSWORD, 
    {
  host: process.env.DB_HOST,
  dialect: "mysql",
  logging: false, // optional: console ma queries na ave
});


(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ db Connection has been established successfully.");
  } catch (error) {
    console.error("❌ Unable to connect to the database:", error);
  }
})();

module.exports = sequelize;