const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const createToken = (userId) => jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

const sendToken = (userId, res) => {
  const token = createToken(userId);
  res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", maxAge: 7*24*60*60*1000 });
  return token;
};

const verifyToken = async (req, res, next) => {
  // console.log("verifyToken middleware called");
  try {
    const token = req.headers["authorization"]?.split(" ")[1] || req.cookies?.token;
    // console.log(token);
    if (!token) return res.status(403).json({ message: "No token provided" });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // console.log(payload.id);
    const user = await User.findOne({ where: { id: payload.id }, attributes: ["id","username","email","role"] });
    // console.log(user);
    if (!user) return res.status(404).json({ message: "User not found" });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: "Access denied" });
  next();
};

module.exports = { createToken, sendToken, verifyToken, authorizeRoles };
