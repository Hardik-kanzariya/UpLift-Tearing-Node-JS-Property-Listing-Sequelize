// const bcrypt = require("bcrypt");
// const  User  = require("../models/user.model");
// const { sendToken } = require("../middleware/auth.utils");
// const { ROLES } = require("../constants");
// const { validate, userSignUpSchema, userSignInSchema } = require("../validations/schemas");

// // ----------------- Register User ----------------
// exports.registerUser = async (req, res) => {
//   try {
//     const { username, first_name, last_name, email, password, role } = req.body;

//     // Check if user already exists
//     const existing = await User.findOne({ where: { email } });
//     if (existing) {
//       return res.status(400).json({ status: 400, message: "User already exists with this email" });
//     }

//     // Auto-split username if first_name / last_name not provided
//     const names = username.trim().split(" ");
//     const first_name_val = first_name || names[0];
//     const last_name_val = last_name || (names.length > 1 ? names.slice(1).join(" ") : "");

//     // Role validation
//     const userRole = Object.values(ROLES).includes(role) ? role : ROLES.USER;

//     // Create user in DB (model hook will hash the password)
//     const user = await User.create({
//       username,
//       first_name: first_name_val,
//       last_name: last_name_val,
//       email,
//       password, 
//       role: userRole
//     });

//     // Generate JWT token + send cookie
//     const token = await sendToken(user.id, res);

//     return res.status(200).json({ status: 200, message: "User registered successfully", token });

//   } catch (error) {
//     console.error("Register Error:", error);
//     return res.status(500).json({ status: 500, message: "Internal Server Error" });
//   }
// };

// // ----------------- Login User -----------------
// exports.loginUser = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     const user = await User.findOne({ where: { email } });
//     if (!user) {
//       return res.status(400).json({ status: 400, message: "Invalid email or password" });
//     }

//     // Compare password using model helper
//     const isMatch = await user.comparePassword(password);

//     if (!isMatch) {
//       return res.status(400).json({ status: 400, message: "Invalid email or password" });
//     }

//     const token = await sendToken(user.id, res);
//     return res.status(200).json({ status: 200, message: "Login successful", token });

//   } catch (error) {
//     console.error("Login Error:", error);
//     return res.status(500).json({ status: 500, message: "Internal Server Error" });
//   }
// };

// // ----------------- Logout User -----------------
// exports.logoutUser = (req, res) => {
//   try {
//     res.clearCookie("token");
//     return res.status(200).json({ status: 200, message: "Successfully logged out" });
//   } catch (error) {
//     console.error("Logout Error:", error);
//     return res.status(500).json({ status: 500, message: "Internal Server Error" });
//   }
// };

const bcrypt = require("bcrypt");
const User = require("../models/user.model");
const { sendToken } = require("../middleware/auth.utils");
const { ROLES } = require("../constants");

// ----------------- Register User ----------------
exports.registerUser = async (req, res) => {
  try {
    const { username, first_name, last_name, email, password, role } = req.body;

    // Check if email already exists
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ status: 400, message: "User already exists with this email" });
    }

    // Prepare names
    const names = username.trim().split(" ");
    const first_name_val = first_name || names[0];
    const last_name_val = last_name || (names.length > 1 ? names.slice(1).join(" ") : "");

    // Role
    const userRole = Object.values(ROLES).includes(role) ? role : ROLES.USER;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      username,
      first_name: first_name_val,
      last_name: last_name_val,
      email,
      password: hashedPassword,
      role: userRole,
    });

    const token = await sendToken(user.id, res);

    return res.status(200).json({ status: 200, message: "User registered successfully", token });

  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ status: 500, message: "Internal Server Error" });
  }
};

// ----------------- Login User -----------------
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ status: 400, message: "Invalid email or password" });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ status: 400, message: "Invalid email or password" });
    }

    const token = await sendToken(user.id, res);
    return res.status(200).json({ status: 200, message: "Login successful", token });

  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ status: 500, message: "Internal Server Error" });
  }
};

// ----------------- Logout User -----------------
exports.logoutUser = (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({ status: 200, message: "Successfully logged out" });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({ status: 500, message: "Internal Server Error" });
  }
};
