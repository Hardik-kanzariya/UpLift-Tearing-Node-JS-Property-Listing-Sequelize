require("dotenv").config();
const bcrypt = require("bcrypt");
const { sendMail } = require("../utils/sendMali");
const { isInvalidIds } = require("../utils/idvalidation");
const  User  = require("../models/user.model");
const { Review } = require("../models/review.model");
const { Op } = require("sequelize");

// ---------------- Utility: Generate 6-digit OTP ----------------
const generateOtp = () => Math.floor(100000 + Math.random() * 900000);

// -------------------- Get Logged-in User --------------------
exports.getUser = (req, res) => {
  res.status(200).json({ status: 200, message: "User fetched successfully", user: req.user });
};

// -------------------- Get User Profile with review stats --------------------
exports.getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId, { attributes: { exclude: ["password"] }, raw: true });
    if (!user) return res.status(404).json({ status: 404, message: "User not found" });

    // Split username if first_name/last_name missing
    if (!user.first_name || !user.last_name) {
      const names = user.username.trim().split(" ");
      user.first_name = names[0];
      user.last_name = names.slice(1).join(" ") || "";
    }

    const totalReviews = await Review.count({ where: { reviewerId: userId } });
    const uniqueProperties = await Review.count({ where: { reviewerId: userId }, distinct: true, col: "propertyId" });

    const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);
    const reviewsLast12Hours = await Review.count({ where: { reviewerId: userId, createdAt: { [Op.gte]: twelveHoursAgo } } });

    res.status(200).json({
      status: 200,
      message: "Profile fetched successfully",
      data: {
        ...user,
        fullName: `${user.first_name} ${user.last_name}`.trim(),
        totalReviews,
        propertiesReviewed: uniqueProperties,
        reviewsLast12Hours,
      },
    });
  } catch (err) {
    console.error("getUserProfile error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Get All Users (Admin with pagination) --------------------
exports.getAllUsers = async (req, res) => {
  try {
    let { search = "", role, page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);
    const offset = (page - 1) * limit;

    const where = {};
    if (role) where.role = role;
    if (search) where[Op.or] = [
      { username: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
    ];

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ["password"] },
      limit,
      offset,
      order: [["createdAt", "DESC"]],
    });

    const usersWithStats = await Promise.all(
      rows.map(async (user) => {
        if (!user.first_name || !user.last_name) {
          const names = user.username.trim().split(" ");
          user.first_name = names[0];
          user.last_name = names.slice(1).join(" ") || "";
        }
        const totalReviews = await Review.count({ where: { reviewerId: user.id } });
        const uniqueProperties = await Review.count({ where: { reviewerId: user.id }, distinct: true, col: "propertyId" });
        return { ...user.dataValues, fullName: `${user.first_name} ${user.last_name}`.trim(), totalReviews, propertiesReviewed: uniqueProperties };
      })
    );

    res.status(200).json({
      status: 200,
      message: "Users fetched successfully",
      page,
      limit,
      totalCount: count,
      totalPages: Math.ceil(count / limit),
      users: usersWithStats,
    });
  } catch (err) {
    console.error("getAllUsers error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Get User by ID --------------------
exports.getUserById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isInvalidIds([id])) return res.status(400).json({ status: 400, message: "Invalid user ID" });

    //Allow only self-view OR admin
    if (req.user.id !== id && req.user.role !== "admin") {
      return res.status(403).json({ status: 403, message: "You can only view your own account" });
    }

    const user = await User.findByPk(id, { attributes: { exclude: ["password"] }, raw: true });
    if (!user) return res.status(404).json({ status: 404, message: "User not found" });

    if (!user.first_name || !user.last_name) {
      const names = user.username.trim().split(" ");
      user.first_name = names[0];
      user.last_name = names.slice(1).join(" ") || "";
    }

    res.status(200).json({
      status: 200,
      message: "User fetched successfully",
      user: { ...user, fullName: `${user.first_name} ${user.last_name}`.trim() },
    });
  } catch (err) {
    console.error("getUserById error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Update User --------------------
exports.updateUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    // console.log(id,"id");

    if (isInvalidIds([id])) return res.status(400).json({ status: 400, message: "Invalid user ID" });

    // Check if logged-in user is same as requested ID
    if (req.user.id !== id) {
      return res.status(403).json({ status: 403, message: "You can only update your own profile" });
    }

    if (!Object.keys(req.body).length) return res.status(400).json({ status: 400, message: "No updates provided" });

    if (req.body.username) {
      const names = req.body.username.trim().split(" ");
      req.body.first_name = names[0];
      req.body.last_name = names.slice(1).join(" ") || "";
    }

    await User.update(req.body, { where: { id } });
    const updatedUser = await User.findByPk(id, { attributes: { exclude: ["password"] }, raw: true });
    const fullName = `${updatedUser.first_name} ${updatedUser.last_name}`.trim();

    res.status(200).json({ status: 200, message: "User updated successfully", data: { ...updatedUser, fullName } });
  } catch (err) {
    console.log(err);
    console.error("updateUser error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};


// -------------------- Delete User --------------------
exports.deleteUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isInvalidIds([id])) return res.status(400).json({ status: 400, message: "Invalid user ID" });

     if (req.user.id !== id) {
      return res.status(403).json({ status: 403, message: "You can only delete your own account" });
    }

    await User.destroy({ where: { id } });
    res.status(200).json({ status: 200, message: "User deleted successfully" });
  } catch (err) {
    console.error("deleteUser error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Send Email OTP --------------------
exports.sendEmailOtp = async (req, res) => {
  try {
    const { id: userId, email } = req.user;
    if (!email) return res.status(400).json({ status: 400, message: "User email missing" });

    const otp = generateOtp();
    await User.upsert({ id: userId, emailOtp: otp, emailOtpCreatedAt: new Date() });

    const sent = await sendMail(email, `Your OTP is: ${otp}`, "Email Verification");
    if (!sent) return res.status(500).json({ status: 500, message: "Failed to send OTP" });

    res.status(200).json({ status: 200, message: "OTP sent to email" });
  } catch (err) {
    console.error("sendEmailOtp error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Verify Email OTP --------------------
exports.verifyEmail = async (req, res) => {
  try {
    const { otp } = req.body;
    const { id: userId } = req.user;
    const user = await User.findByPk(userId);

    if (!user || user.emailOtp !== otp) return res.status(400).json({ status: 400, message: "Invalid OTP" });

    user.emailVerified = true;
    user.emailOtp = null;
    await user.save();

    res.status(200).json({ status: 200, message: "Email verified successfully" });
  } catch (err) {
    console.error("verifyEmail error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Send Reset Password OTP --------------------
exports.sendResetPasswordEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ status: 400, message: "Email is required" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ status: 404, message: "User not found" });

    const otp = generateOtp();
    user.resetPasswordOtp = otp;
    user.resetPasswordOtpCreatedAt = new Date();
    await user.save();

    const sent = await sendMail(email, `Your password reset OTP is: ${otp}`, "Password Reset");
    if (!sent) return res.status(500).json({ status: 500, message: "Failed to send OTP" });

    res.status(200).json({ status: 200, message: "Password reset OTP sent to email" });
  } catch (err) {
    console.error("sendResetPasswordEmail error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};

// -------------------- Reset Password --------------------
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) return res.status(400).json({ status: 400, message: "Email, OTP, and new password are required" });

    const user = await User.findOne({ where: { email, resetPasswordOtp: otp } });
    if (!user) return res.status(400).json({ status: 400, message: "Invalid OTP" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetPasswordOtp = null;
    await user.save();

    res.status(200).json({ status: 200, message: "Password reset successfully" });
  } catch (err) {
    console.error("resetPassword error:", err);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};
