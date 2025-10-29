import express from "express";
import Property from "../models/Property.js";

const router = express.Router();

// Save new property
router.post("/", async (req, res) => {
  try {
    const newProperty = new Property(req.body);
    await newProperty.save();
    res.status(201).json({ message: "Property saved successfully!" });
  } catch (error) {
    console.error("Error saving property:", error);
    res.status(500).json({ error: error.message });
  }
});

// Get all properties
router.get("/", async (req, res) => {
  try {
    const properties = await Property.find();
    res.json(properties);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
