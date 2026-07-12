const express = require("express");
const router  = express.Router();
const db      = require("../db");

// GET all departments (EPM: Entity Dimension)
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM departments ORDER BY name");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new department
router.post("/", async (req, res) => {
  const { code, name } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO departments (code, name) VALUES (?, ?)",
      [code, name]
    );
    res.status(201).json({ id: result.insertId, code, name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
