const express = require("express");
const router  = express.Router();
const db      = require("../db");

// GET all periods (EPM: Time Dimension)
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM periods ORDER BY year, month_number"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
