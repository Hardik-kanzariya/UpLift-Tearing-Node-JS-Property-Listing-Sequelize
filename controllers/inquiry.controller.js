const { Inquiry } = require("../models/inquiry.model");
const { Property } = require("../models/property.model");

// -------------------- Send Message --------------------
exports.sendMessage = async (req, res) => {
  try {
    const { propertyId, message } = req.body;
    if (!propertyId || !message) {
      return res.status(400).json({ status: 400, message: "propertyId and message are required" });
    }

    const fromUserId = req.user.id;

    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ status: 404, message: "Property not found" });
    }

    const toUserId = property.ownerId;
    if (fromUserId === toUserId) {
      return res.status(400).json({ status: 400, message: "You cannot send a message to your own property" });
    }

    const inquiry = await Inquiry.create({
      propertyId,
      from: fromUserId,
      to: toUserId,
      message
    });

    res.status(201).json({ status: 201, message: "Message sent successfully", data: inquiry });
  } catch (err) {
    console.error("sendMessage error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Get Messages --------------------
exports.getMessages = async (req, res) => {
  try {
    const { propertyId, toUserId } = req.body;
    const fromUserId = req.user.id;

    if (!propertyId || !toUserId) {
      return res.status(400).json({ status: 400, message: "propertyId and toUserId are required" });
    }

    const messages = await Inquiry.findAll({
      where: {
        propertyId,
        from: fromUserId,
        to: toUserId
      },
      order: [["createdAt", "ASC"]]
    });

    if (!messages.length) {
      return res.status(404).json({ status: 404, message: "No chat found" });
    }

    res.status(200).json({ status: 200, message: "Chat fetched successfully", data: messages });
  } catch (err) {
    console.error("getMessages error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Update Message --------------------
exports.updateMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!message) return res.status(400).json({ status: 400, message: "Message content is required" });

    const msg = await Inquiry.findByPk(id);
    if (!msg) return res.status(404).json({ status: 404, message: "Message not found" });

    if (req.user.role !== "admin" && msg.from !== req.user.id && msg.to !== req.user.id) {
      return res.status(403).json({ status: 403, message: "You do not have permission to update this message" });
    }

    await msg.update({ message });

    res.status(200).json({ status: 200, message: "Message updated successfully", data: msg });
  } catch (err) {
    console.error("updateMessage error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Delete Message --------------------
exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const msg = await Inquiry.findByPk(id);
    if (!msg) return res.status(404).json({ status: 404, message: "Message not found" });

    if (req.user.role !== "admin" && msg.from !== req.user.id) {
      return res.status(403).json({ status: 403, message: "You do not have permission to delete this message" });
    }

    await msg.destroy();

    res.status(200).json({ status: 200, message: "Message deleted successfully" });
  } catch (err) {
    console.error("deleteMessage error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};
