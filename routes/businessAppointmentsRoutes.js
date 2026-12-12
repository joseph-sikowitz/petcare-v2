/*
  Author: Thai Ken Yong
  November 2026

  Business Appointments CRUD - Express API Routes
*/

import express from "express";
import {
  getAppointmentsByDate,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  searchCustomers,
  getPetsByCustomer,
  getAppointmentsByUserId,
  getAppointmentSuggestions,
} from "../database/businessAppointmentsModel.js";
import { isAuthenticated } from "../middleware/auth.js";

const router = express.Router();

// Improvement 3: Retrieve appointments by date, status and customer/pet name.
router.get("/business/appointments", isAuthenticated, async (req, res) => {
  if (req.user?.owner !== true) {
    return res.status(403).json({
      error: "Business access required",
    });
  }
  try {
    // Improvement 3: Support optional date filtering and name search.
    const { date, status, startTime, endTime, search, allDates } = req.query;

    const showAllDates = allDates === "true";

    if (
      (allDates !== undefined && allDates !== "true" && allDates !== "false") ||
      (!showAllDates && date === undefined) ||
      (date !== undefined &&
        (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date))) ||
      (status !== undefined &&
        (typeof status !== "string" ||
          !["scheduled", "completed", "cancelled"].includes(status))) ||
      (search !== undefined &&
        (typeof search !== "string" || search.length > 100)) ||
      (startTime !== undefined &&
        (typeof startTime !== "string" ||
          !Number.isFinite(Date.parse(startTime)))) ||
      (endTime !== undefined &&
        (typeof endTime !== "string" ||
          !Number.isFinite(Date.parse(endTime)))) ||
      (startTime === undefined) !== (endTime === undefined) ||
      (startTime !== undefined && new Date(startTime) >= new Date(endTime)) ||
      (showAllDates &&
        (date !== undefined ||
          startTime !== undefined ||
          endTime !== undefined))
    ) {
      return res.status(400).json({
        error: "Invalid appointment filters",
      });
    }

    const appointments = await getAppointmentsByDate(
      date,
      status,
      startTime,
      endTime,
      search?.trim() ?? "",
      showAllDates,
    );
    return res.json(appointments);
  } catch (error) {
    console.error("Error retrieving appointments:", error);
    return res.status(500).json({ error: "Failed to retrieve appointments" });
  }
});

// Improvement 3: Autocomplete existing customer and pet names.
router.get(
  "/business/appointments/suggestions",
  isAuthenticated,
  async (req, res) => {
    if (req.user?.owner !== true) {
      return res.status(403).json({
        error: "Business access required",
      });
    }

    try {
      const { search } = req.query;

      if (typeof search !== "string" || search.trim().length === 0) {
        return res.json([]);
      }

      if (search.length > 100) {
        return res.status(400).json({
          error: "Search must be 100 characters or fewer",
        });
      }

      const suggestions = await getAppointmentSuggestions(search.trim());

      return res.json(suggestions);
    } catch (error) {
      console.error("Error retrieving appointment suggestions:", error);

      return res.status(500).json({
        error: "Failed to retrieve appointment suggestions",
      });
    }
  },
);

// READ: Search customers by name
router.get(
  "/business/appointments/customers",
  isAuthenticated,
  async (req, res) => {
    if (req.user?.owner !== true) {
      return res.status(403).json({
        error: "Business access required",
      });
    }
    try {
      const { search } = req.query;

      if (typeof search !== "string" || !search.trim()) {
        return res.json([]);
      }

      const customers = await searchCustomers(search.trim());
      return res.json(customers);
    } catch (error) {
      console.error("Error searching customers:", error);
      return res.status(500).json({ error: "Failed to search customers" });
    }
  },
);

// READ: Retreive appointments by customer ID
// Added by Joe, 12/2/26
router.get(
  "/business/appointments/customers/:userId",
  isAuthenticated,
  async (req, res) => {
    try {
      const { userId } = req.params;

      if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
        return res.status(400).json({ error: "Invalid customer ID" });
      }

      const appointments = await getAppointmentsByUserId(userId);
      return res.json(appointments);
    } catch (error) {
      console.error("Error retrieving appointments by customer ID:", error);
      return res
        .status(500)
        .json({ error: "Failed to retrieve appointments by customer ID" });
    }
  },
);

// READ: Retrieve pets belonging to a customer
router.get(
  "/business/appointments/customers/:userId/pets",
  isAuthenticated,
  async (req, res) => {
    if (req.user?.owner !== true) {
      return res.status(403).json({
        error: "Business access required",
      });
    }
    try {
      const { userId } = req.params;

      if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
        return res.status(400).json({ error: "Invalid customer ID" });
      }

      const pets = await getPetsByCustomer(userId);
      return res.json(pets);
    } catch (error) {
      console.error("Error retrieving pets:", error);
      return res.status(500).json({ error: "Failed to retrieve pets" });
    }
  },
);

// CREATE: Add a new appointment
router.post("/business/appointments", isAuthenticated, async (req, res) => {
  if (req.user?.owner !== true) {
    return res.status(403).json({
      error: "Business access required",
    });
  }
  try {
    const { user_id, pet_id, service_id, startTime, notes } = req.body;

    // Validate input data
    if (
      ![user_id, pet_id, service_id].every(
        (id) => typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id),
      ) ||
      typeof startTime !== "string" ||
      !Number.isFinite(Date.parse(startTime)) ||
      (notes !== undefined && typeof notes !== "string")
    ) {
      return res.status(400).json({ error: "Invalid appointment data" });
    }

    const appointment = {
      user_id,
      pet_id,
      service_id,
      startTime,
      notes: notes ?? "",
    };

    const createdAppointment = await createAppointment(appointment);
    return res.status(201).json(createdAppointment);
  } catch (error) {
    console.error("Error creating appointment:", error);
    return res.status(500).json({ error: "Failed to create appointment" });
  }
});

// UPDATE: Modify an existing appointment
router.put("/business/appointments/:id", isAuthenticated, async (req, res) => {
  if (req.user?.owner !== true) {
    return res.status(403).json({
      error: "Business access required",
    });
  }
  try {
    const { id } = req.params;
    const { user_id, pet_id, service_id, startTime, status, notes } = req.body;

    // Validate appointment ID
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({ error: "Invalid appointment ID" });
    }

    // Validate input data
    if (
      ![user_id, pet_id, service_id].every(
        (value) => typeof value === "string" && /^[0-9a-fA-F]{24}$/.test(value),
      ) ||
      typeof startTime !== "string" ||
      !Number.isFinite(Date.parse(startTime)) ||
      !["scheduled", "completed", "cancelled"].includes(status) ||
      (notes !== undefined && typeof notes !== "string")
    ) {
      return res.status(400).json({ error: "Invalid appointment data" });
    }

    const appointment = {
      user_id,
      pet_id,
      service_id,
      startTime,
      status,
      notes: notes ?? "",
    };

    const updated = await updateAppointment(id, appointment);

    if (!updated) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    return res.json({ message: "Appointment updated successfully" });
  } catch (error) {
    console.error("Error updating appointment:", error);
    return res.status(500).json({ error: "Failed to update appointment" });
  }
});

// DELETE: Permanently remove an appointment
router.delete(
  "/business/appointments/:id",
  isAuthenticated,
  async (req, res) => {
    if (req.user?.owner !== true) {
      return res.status(403).json({
        error: "Business access required",
      });
    }
    try {
      const { id } = req.params;

      // Validate appointment ID
      if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        return res.status(400).json({ error: "Invalid appointment ID" });
      }

      const deleted = await deleteAppointment(id);

      if (!deleted) {
        return res.status(404).json({ error: "Appointment not found" });
      }

      return res.json({ message: "Appointment deleted successfully" });
    } catch (error) {
      console.error("Error deleting appointment:", error);
      return res.status(500).json({ error: "Failed to delete appointment" });
    }
  },
);

export default router;
