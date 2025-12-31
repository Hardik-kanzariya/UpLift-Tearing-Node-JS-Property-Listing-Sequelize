const express = require("express");
const authRoute = require("./auth.route.js");
const analyticsRoute = require("./analytics.route.js");
const propertyRoute = require("./property.route.js");
const userRoute = require("./user.route.js");
const inquiryRoute = require("./inquiry.route.js");
const wishlistRoute = require("./wishlist.route.js");
const reviewRoute = require("./review.route.js");
const { ROLES } = require("../constants");

const { verifyToken, authorizeRoles } = require("../middleware/auth.utils.js");
const routes = express.Router()

routes.use("/auth", authRoute);
routes.use("/user", verifyToken, userRoute);
routes.use("/properties", verifyToken, authorizeRoles('admin', 'owner'), propertyRoute);
routes.use("/inquiries", inquiryRoute);
routes.use("/wishlist", wishlistRoute);
routes.use("/analytics", verifyToken, authorizeRoles('admin', 'owner'), analyticsRoute);
routes.use("/reviews", verifyToken, reviewRoute);


module.exports = routes

