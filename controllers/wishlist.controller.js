const { Wishlist } = require("../models/wishlist.model");
const { Property } = require("../models/property.model");

// ----------------- Add to wishlist ----------------
exports.addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { propertyId } = req.body;

    if (!propertyId) {
      return res.status(400).json({ status: 400, message: "propertyId is required" });
    }

    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ status: 404, message: "Property not found" });
    }

    // Prevent duplicate wishlist entries
    const existing = await Wishlist.findOne({ where: { userId, propertyId } });
    if (existing) {
      return res.status(400).json({ status: 400, message: "Property already in wishlist" });
    }

    const item = await Wishlist.create({ userId, propertyId });
    res.status(201).json({ status: 201, message: "Added to wishlist", data: item });
  } catch (err) {
    console.error("addToWishlist error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// ------------------ Get user wishlist ----------------
exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    let { page = 1, limit = 10, search = "", sortBy = "asc", priceMin = 0, priceMax = 999999999 } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);
    const offset = (page - 1) * limit;
    const order = sortBy.toLowerCase() === "desc" ? "DESC" : "ASC";

    const where = {
      userId
    };

    if (search) {
      where["$Property.title$"] = { [Op.like]: `%${search}%` };
    }

    const wishlist = await Wishlist.findAndCountAll({
      where,
      include: [{ model: Property }],
      limit,
      offset,
      order: [["createdAt", order]]
    });

    res.status(200).json({
      status: 200,
      message: "Wishlist fetched successfully",
      page,
      limit,
      totalCount: wishlist.count,
      totalPages: Math.ceil(wishlist.count / limit),
      data: wishlist.rows
    });
  } catch (err) {
    console.error("getWishlist error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Remove from wishlist ----------------
exports.deleteWishlistItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { wishlistId, propertyId } = req.body;

    let deletedItem;

    if (req.user.role === "admin" && wishlistId) {
      deletedItem = await Wishlist.destroy({ where: { id: wishlistId } });
    } else if (propertyId) {
      deletedItem = await Wishlist.destroy({ where: { userId, propertyId } });
    } else {
      return res.status(400).json({ status: 400, message: "Provide propertyId (user) or wishlistId (admin)" });
    }

    res.status(200).json({ status: 200, message: "Wishlist item deleted successfully", data: deletedItem });
  } catch (err) {
    console.error("deleteWishlistItem error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};
