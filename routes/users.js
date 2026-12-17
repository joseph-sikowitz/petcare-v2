/*
  Author: Joseph Sikowitz
  October 2026
*/

import express from "express";
import { ObjectId } from "mongodb";
import {
  getUserCount,
  getUserById,
  getUserByQuery,
  postUser,
  putUser,
  deleteUser,
} from "../database/users.js";
import { isAuthenticated } from "../middleware/auth.js";

const usersRouter = express.Router();

// Only logged-in users can read, edit, or delete user accounts
usersRouter.use("/users", isAuthenticated);

// GET for total users documents
usersRouter.get("/users/count", async (req, res) => {
  try {
    const count = await getUserCount();
    return res.status(200).json({ usersTotal: count });
  } catch (error) {
    console.error("Error getting users count: ", error.message);
    return res.status(500).json({ error: error.message });
  }
});

// GET users by query
usersRouter.get("/users", async (req, res) => {
  try {
    const queryResult = await getUserByQuery(req.query);
    return res.status(200).json(queryResult);
  } catch (error) {
    console.error("Error getting users by query: ", error.message);
    return res.status(500).json({ error: error.message });
  }
});

// GET users by ID
usersRouter.get("/users/:id", async (req, res) => {
  try {
    // Check if passed ID is valid and throw 422 if not
    if (!ObjectId.isValid(req.params.id)) {
      const error = new Error("ObjectId invalid");
      error.code = 422;
      throw error;
    }
    const record = await getUserById(req.params.id);
    return res.status(200).json(record);
  } catch (error) {
    console.error("GET for /api/users/:id: ", error.message);
    if (!error.code) {
      return res.status(500).json({ error: error.message });
    }
    return res.status(error.code).json({ error: error.message });
  }
});

// POST new user
usersRouter.post("/users", async (req, res) => {
  try {
    const postResult = await postUser(req.body);
    return res.status(200).json(postResult);
  } catch (error) {
    console.error("POST for /api/users: ", error.message);
    return res.status(500).json({ error: error.message });
  }
});

// PUT existing user
usersRouter.put("/users/:id", async (req, res) => {
  try {
    // Check if passed ID is valid and throw 422 if not
    if (!ObjectId.isValid(req.params.id)) {
      const error = new Error("ObjectId invalid");
      error.code = 422;
      throw error;
    }
    const putResult = await putUser(req.params.id, req.body);
    return res.status(200).json(putResult);
  } catch (error) {
    console.error("PUT for /api/users: ", error.message);
    if (!error.code) {
      return res.status(500).json({ error: error.message });
    }
    return res.status(error.code).json({ error: error.message });
  }
});

// DELETE existing user
usersRouter.delete("/users/:id", async (req, res) => {
  try {
    // Check if passed ID is valid and throw 422 if not
    if (!ObjectId.isValid(req.params.id)) {
      const error = new Error("ObjectId invalid");
      error.code = 422;
      throw error;
    }
    const deleteResult = await deleteUser(req.params.id);
    return res.status(200).json(deleteResult);
  } catch (error) {
    console.error("DELETE for /api/users: ", error.message);
    if (!error.code) {
      return res.status(500).json({ error: error.message });
    }
    return res.status(error.code).json({ error: error.message });
  }
});

export default usersRouter;
