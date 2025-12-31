const { User } = require("../models/user.model");
const { Inquiry } = require("../models/inquiry.model");
const { Property } = require("../models/property.model");
const { Wishlist } = require("../models/wishlist.model");
const { Op } = require("sequelize");

// -------------------- User Analytics ----------------
exports.userAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { isActive: true } });
    const admins = await User.count({ where: { role: "admin" } });
    const regularUsers = await User.count({ where: { role: "user" } });

    // last 1 day ka date
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const recent = await User.findAll({
      where: { createdAt: { [Op.gte]: yesterday } },
      order: [["createdAt", "DESC"]],
      limit: 20
    });

    res.status(200).json({
      status: 200,
      message: "User analytics fetched successfully",
      data: {
        overview: { totalUsers, activeUsers, admins, regularUsers },
        recent: { count: recent.length, users: recent }
      }
    });
  } catch (err) {
    console.error("userAnalytics error:", err);
    res.status(500).json({ status: 500, message: "Failed to fetch user analytics: " + err.message });
  }
};

// -------------------- Inquiry Analytics ----------------
exports.inquiryAnalytics = async (req, res) => {
  try {
    const total = await Inquiry.count();
    const open = await Inquiry.count({ where: { status: "open" } });
    const closed = await Inquiry.count({ where: { status: "closed" } });

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const recent = await Inquiry.findAll({
      where: { createdAt: { [Op.gte]: yesterday } },
      order: [["createdAt", "DESC"]],
      limit: 20
    });

    res.status(200).json({
      status: 200,
      message: "Inquiry analytics fetched successfully",
      data: {
        overview: { total, open, closed },
        recent: { count: recent.length, inquiries: recent }
      }
    });
  } catch (err) {
    console.error("inquiryAnalytics error:", err);
    res.status(500).json({ status: 500, message: "Failed to fetch inquiry analytics: " + err.message });
  }
};

// -------------------- Property Analytics ----------------
exports.propertiesAnalytics = async (req, res) => {
  try {
    const total = await Property.count();
    const available = await Property.count({ where: { status: "available" } });
    const sold = await Property.count({ where: { status: "sold" } });

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const recent = await Property.findAll({
      where: { createdAt: { [Op.gte]: yesterday } },
      order: [["createdAt", "DESC"]],
      limit: 20
    });

    res.status(200).json({
      status: 200,
      message: "Property analytics fetched successfully",
      data: {
        overview: { totalProperties: total, availableProperties: available, soldProperties: sold },
        recent: { count: recent.length, properties: recent }
      }
    });
  } catch (err) {
    console.error("propertiesAnalytics error:", err);
    res.status(500).json({ status: 500, message: "Failed to fetch property analytics: " + err.message });
  }
};

// -------------------- Wishlist Analytics ----------------
exports.wishlistAnalytics = async (req, res) => {
  try {
    const totalItems = await Wishlist.count();
    const uniqueUsers = await Wishlist.count({ distinct: true, col: "userId" });
    const uniqueProperties = await Wishlist.count({ distinct: true, col: "propertyId" });

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const recent = await Wishlist.findAll({
      where: { createdAt: { [Op.gte]: yesterday } },
      order: [["createdAt", "DESC"]],
      limit: 20
    });

    res.status(200).json({
      status: 200,
      message: "Wishlist analytics fetched successfully",
      data: {
        overview: { totalItems, uniqueUsers, uniqueProperties },
        recent: { count: recent.length, wishlists: recent }
      }
    });
  } catch (err) {
    console.error("wishlistAnalytics error:", err);
    res.status(500).json({ status: 500, message: "Failed to fetch wishlist analytics: " + err.message });
  }
};
