import express from "express";
import Form from "../models/Form.js"; // adjust path if needed

const router = express.Router();

// Example POST route to save form data
router.post("/", async (req, res) => {
  try {
    const newForm = new Form(req.body);
    await newForm.save();
    res.status(201).json({ message: "Form saved successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
