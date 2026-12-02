/*
  Author: Joseph Sikowitz
  November 2026
  
  Backend server
*/

import express from "express";
import session from "express-session";
import dotenv from "dotenv";
//import path from "node:path";
import passport from "./config/passport.js";

import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import petsRouter from "./routes/pets.js";
import businessServicesRouter from "./routes/businessServicesRoutes.js";
import businessAppointmentsRouter from "./routes/businessAppointmentsRoutes.js";

// Read environment variables
dotenv.config({ quiet: true });

const app = express();
//app.set("trust proxy", 1);
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session config
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, //set to true in prod
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

// Initialize Passport and session
app.use(passport.initialize());
app.use(passport.session());

// Serve the React production build
// Reenable in prod
//app.use(express.static("./frontend/dist"));

// Backend API routes
app.use("/api", usersRouter);
app.use("/api", petsRouter);
app.use("/api", businessServicesRouter);
app.use("/api", businessAppointmentsRouter);

app.use("/api/auth", authRouter);

// Return React's index.html for frontend routes
// Reenable in prod
/*app.get("/{*path}", (req, res) => {
  res.sendFile(path.resolve("frontend/dist/index.html"));
});*/

app.listen(PORT, () => {
  console.log("Server is live");
});
