

// import bcrypt from "bcryptjs";
// import User from "../models/User.js";
// import { generateToken } from "../utils/generateToken.js";
// import dotenv from "dotenv";
// dotenv.config();

// const COOKIE_NAME = process.env.COOKIE_NAME || "natyalok_token";

// export const register = async (req, res, next) => {
//   try {
//     const { name, email, password } = req.body;
//     if (!email || !password || !name) return res.status(400).json({ message: "Missing fields" });

//     let user = await User.findOne({ email });
//     if (user) return res.status(400).json({ message: "User already exists" });

//     const salt = await bcrypt.genSalt(10);
//     const hashed = await bcrypt.hash(password, salt);

//     user = await User.create({ name, email, password: hashed });
//     const token = generateToken({ id: user._id, role: user.role });

//     // Set cookie
//     res.cookie(COOKIE_NAME, token, { httpOnly: true, maxAge: 1000*60*60*24*7 });

//     console.log("REGISTER SUCCESS | Token:", token);
//     res.status(201).json({ message: "User registered", token });
//   } catch (err) {
//     console.error("REGISTER ERROR:", err);
//     next(err);
//   }
// };

// export const login = async (req, res, next) => {
//   try {
//     const { email, password } = req.body;
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ message: "Invalid credentials" });

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

//     const token = generateToken({ id: user._id, role: user.role });

//     // Set cookie
//     res.cookie(COOKIE_NAME, token, { httpOnly: true, maxAge: 1000*60*60*24*7 });

//     console.log("LOGIN SUCCESS | Token:", token);
//     res.json({ message: "Login successful", token });
//   } catch (err) {
//     console.error("LOGIN ERROR:", err);
//     next(err);
//   }
// };

// export const logout = (req, res) => {
//   res.clearCookie(COOKIE_NAME);
//   console.log("LOGOUT SUCCESS");
//   res.json({ message: "Logged out successfully" });
// };
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";
import dotenv from "dotenv";
dotenv.config();

const COOKIE_NAME = process.env.COOKIE_NAME || "natyalok_token";

// Colors
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  fgGreen: "\x1b[32m",
  fgYellow: "\x1b[33m",
  fgCyan: "\x1b[36m",
  fgMagenta: "\x1b[35m",
  fgRed: "\x1b[31m",
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password || !name) 
      return res.status(400).json({ message: "Missing fields" });

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    user = await User.create({ name, email, password: hashed });
    const token = generateToken({ id: user._id, role: user.role });

    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
    });

    // Colorful console logs
    console.log(`${colors.fgGreen}%c✅ User Registered%c`, "", colors.reset);
    console.log(`${colors.fgCyan}User ID: ${user._id}${colors.reset}`);
    console.log(`${colors.fgYellow}Email: ${email}${colors.reset}`);
    console.log(`${colors.fgMagenta}JWT Token: ${token}${colors.reset}`);
    console.log("----------------------------------------------------");

    if (req.headers.accept?.includes("application/json")) {
      return res.status(201).json({ message: "User registered", token });
    } else {
      return res.redirect("/movies");
    }
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      if (req.headers.accept?.includes("application/json")) {
        return res.status(400).json({ message: "Invalid credentials" });
      }
      return res.status(400).render("pages/login", { error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      if (req.headers.accept?.includes("application/json")) {
        return res.status(400).json({ message: "Invalid credentials" });
      }
      return res.status(400).render("pages/login", { error: "Invalid credentials" });
    }

    const token = generateToken({ id: user._id, role: user.role });
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7
    });

    // Colorful console logs for login
    console.log(`${colors.fgGreen}%c🔑 User Logged In%c`, "", colors.reset);
    console.log(`${colors.fgCyan}User ID: ${user._id}${colors.reset}`);
    console.log(`${colors.fgYellow}Email: ${email}${colors.reset}`);
    console.log(`${colors.fgMagenta}JWT Token: ${token}${colors.reset}`);
    console.log("----------------------------------------------------");

    if (req.headers.accept?.includes("application/json")) {
      return res.status(200).json({ message: "Login successful", token });
    } else {
      return res.redirect("/movies");
    }
  } catch (err) {
    next(err);
  }
};

export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME);
  console.log(`${colors.fgRed}%c🚪 User Logged Out%c`, "", colors.reset);
  res.redirect("/auth/login");
};
