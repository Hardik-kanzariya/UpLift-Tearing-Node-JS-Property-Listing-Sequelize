const { Op } = require("sequelize");
const { Property } = require("../models/property.model");
const { propertySchema } = require("../validations/schemas");

// -------------------- Create Property --------------------
exports.addProperty = async (req, res) => {
  try {
    // Only admin or owner can create properties
    if (req.user.role !== "admin" && req.user.role !== "owner") {
      return res.status(403).json({ status: 403, message: "Only owners or admins can add properties" });
    }

    if (!req.file) {
      return res.status(400).json({ status: 400, message: "Property image required" });
    }

    const { error, value } = propertySchema.validate(req.body);
    if (error) {
      return res.status(400).json({ status: 400, message: error.details[0].message });
    }

    const property = await Property.create({
      ...value,
      ownerId: req.user.id,
      profileImage: `/${req.file.path.replace(/\\/g, "/")}`,
    });

    res.status(201).json({ status: 201, message: "Property created successfully", data: property });
  } catch (err) {
    console.error("addProperty error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Update Property --------------------
exports.updateProperty = async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) return res.status(404).json({ status: 404, message: "Property not found" });

    // Only admin or property owner can update
    if (req.user.role !== "admin" && req.user.id !== property.ownerId) {
      return res.status(403).json({ status: 403, message: "Permission denied" });
    }

    const { error, value } = propertySchema.validate(req.body, { allowUnknown: true });
    if (error) return res.status(400).json({ status: 400, message: error.details[0].message });

    if (req.file) value.profileImage = `/${req.file.path.replace(/\\/g, "/")}`;

    await property.update(value);

    res.status(200).json({ status: 200, message: "Property updated successfully", data: property });
  } catch (err) {
    console.error("updateProperty error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Delete Property --------------------
exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) return res.status(404).json({ status: 404, message: "Property not found" });

    // Only admin or property owner can delete
    if (req.user.role !== "admin" && req.user.id !== property.ownerId) {
      return res.status(403).json({ status: 403, message: "Permission denied" });
    }

    await property.destroy();
    res.status(200).json({ status: 200, message: "Property deleted successfully" });
  } catch (err) {
    console.error("deleteProperty error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Get All Properties --------------------
exports.getAllProperties = async (req, res) => {
  try {
    let { search = "", page = 1, limit = 10, sortBy = "createdAt", sortOrder = "DESC" } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);
    const offset = (page - 1) * limit;

    const where = {};
    if (search) where.title = { [Op.like]: `%${search}%` };

    const { count, rows } = await Property.findAndCountAll({
      where,
      limit,
      offset,
      order: [[sortBy, sortOrder.toUpperCase()]],
    });

    res.status(200).json({
      status: 200,
      message: "Properties fetched successfully",
      page,
      limit,
      totalCount: count,
      totalPages: Math.ceil(count / limit),
      data: rows,
    });
  } catch (err) {
    console.error("getAllProperties error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Get Property by ID --------------------
exports.getPropertyById = async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) return res.status(404).json({ status: 404, message: "Property not found" });

    res.status(200).json({ status: 200, message: "Property fetched successfully", data: property });
  } catch (err) {
    console.error("getPropertyById error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Change Visibility --------------------
exports.changeVisibility = async (req, res) => {
  try {
    const { id, active } = req.body;
    if (!id || active === undefined)
      return res.status(400).json({ status: 400, message: "id and active required" });

    const property = await Property.findByPk(id);
    if (!property) return res.status(404).json({ status: 404, message: "Property not found" });

    // Only admin or property owner can change visibility
    if (req.user.role !== "admin" && req.user.id !== property.ownerId) {
      return res.status(403).json({ status: 403, message: "Permission denied" });
    }

    await property.update({ active });

    res.status(200).json({ status: 200, message: "Visibility updated", data: property });
  } catch (err) {
    console.error("changeVisibility error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};
