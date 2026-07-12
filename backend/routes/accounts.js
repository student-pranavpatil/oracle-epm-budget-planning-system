const express = require("express");
const router  = express.Router();
const db      = require("../db");

// GET all accounts (EPM: Account Dimension)
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM accounts ORDER BY type, name");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new account
router.post("/", async (req, res) => {
  const { code, name, type } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO accounts (code, name, type) VALUES (?, ?, ?)",
      [code, name, type]
    );
    res.status(201).json({ id: result.insertId, code, name, type });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
