// import express from "express";
// import http from "http";
// import { fileURLToPath } from "url";
// import path from "path";
// import dotenv from "dotenv";
// import cookieParser from "cookie-parser";
// import connectDB from "./config/db.js";
// import authRoutes from "./routes/authRoutes.js";
// import movieRoutes from "./routes/movieRoutes.js";
// import bookingRoutes from "./routes/bookingRoutes.js";
// import userRoutes from "./routes/userRoutes.js";
// import { initSeatSocket } from "./sockets/seatSocket.js";
// import { errorHandler } from "./middleware/errorMiddleware.js";

// dotenv.config();


// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// await connectDB();

// const app = express();
// const server = http.createServer(app);
// const io = initSeatSocket(server);

// // Attach io to req for controllers
// app.use((req, res, next) => {
//   req.io = io;
//   next();
// });

// // View engine
// app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views"));

// // Middleware
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));
// app.use(cookieParser());
// app.use(express.static(path.join(__dirname, "public")));

// // Routes
// app.use("/auth", authRoutes);
// app.use("/movies", movieRoutes);
// app.use("/bookings", bookingRoutes);      // web routes
// app.use("/api/bookings", bookingRoutes);  // API
// app.use("/", userRoutes);                 // profile route
// app.get("/about", (req, res) => {
//     res.render("pages/about", { user: req.user || null });
//   });
  
// // Root route -> render index page
// app.get("/", (req, res) => {
//     res.render("pages/index", { user: req.user || null });
//   });
  
// // Error handler
// app.use(errorHandler);

// const PORT = process.env.PORT || 3000;
// server.listen(PORT, () => {
//   console.log(`Server listening on port ${PORT}`);
// });
import express from "express";
import http from "http";
import { fileURLToPath } from "url";
import path from "path";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import movieRoutes from "./routes/movieRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { initSeatSocket } from "./sockets/seatSocket.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import User from "./models/User.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

await connectDB();

const app = express();
const server = http.createServer(app);
const io = initSeatSocket(server);

// Attach io to req for controllers
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// Middleware to read JWT from cookie / header and log user
app.use(async (req, res, next) => {
  try {
    const token = req.cookies?.[process.env.COOKIE_NAME] || req.headers.authorization?.split(" ")[1];
    if (token) {
      console.log("JWT token received:", token);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (user) {
        req.user = user;
        console.log("Authenticated user:", user.email, "| role:", user.role);
      } else {
        console.log("User not found for this token");
      }
    } else {
      console.log("No JWT token sent in cookie or Authorization header");
    }
  } catch (err) {
    console.error("Error decoding JWT:", err.message);
  }
  next();
});

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Routes
app.use("/auth", authRoutes);
app.use("/movies", movieRoutes);
app.use("/bookings", bookingRoutes);      // web routes
app.use("/api/bookings", bookingRoutes);  // API
app.use("/", userRoutes);                 // profile route
app.get("/login", (req, res) => {
  res.render("pages/login", { user: req.user || null });
});app.get("/about", (req, res) => {
  res.render("pages/about", { user: req.user || null });
});

app.get("/", (req, res) => {
  res.render("pages/index", { user: req.user || null });
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
