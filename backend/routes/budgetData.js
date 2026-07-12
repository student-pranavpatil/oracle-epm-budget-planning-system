const express = require("express");
const router  = express.Router();
const db      = require("../db");

// GET budget data with filters
// EPM: Reading data cells from a cube (like Essbase retrieve)
router.get("/", async (req, res) => {
  const { department_id, account_id, scenario, year } = req.query;
  try {
    let query = `
      SELECT
        bd.id,
        d.name  AS department,
        a.name  AS account,
        a.type  AS account_type,
        p.month_name,
        p.month_number,
        p.year,
        s.name  AS scenario,
        bd.amount
      FROM budget_data bd
      JOIN departments d ON bd.department_id = d.id
      JOIN accounts    a ON bd.account_id    = a.id
      JOIN periods     p ON bd.period_id     = p.id
      JOIN scenarios   s ON bd.scenario_id   = s.id
      WHERE 1=1
    `;
    const params = [];

    if (department_id) { query += " AND bd.department_id = ?"; params.push(department_id); }
    if (account_id)    { query += " AND bd.account_id = ?";    params.push(account_id); }
    if (scenario)      { query += " AND s.name = ?";           params.push(scenario); }
    if (year)          { query += " AND p.year = ?";           params.push(year); }

    query += " ORDER BY p.month_number, d.name, a.name";

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST - Save/update a data cell (EPM: like submitting a planning form)
router.post("/", async (req, res) => {
  const { department_id, account_id, period_id, scenario_id, amount } = req.body;
  try {
    await db.query(
      `INSERT INTO budget_data (department_id, account_id, period_id, scenario_id, amount)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE amount = VALUES(amount), updated_at = NOW()`,
      [department_id, account_id, period_id, scenario_id, amount]
    );
    res.status(201).json({ message: "Data saved successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST bulk - Save multiple cells at once (EPM: bulk data load)
router.post("/bulk", async (req, res) => {
  const { entries } = req.body; // array of { department_id, account_id, period_id, scenario_id, amount }
  if (!entries || !entries.length) {
    return res.status(400).json({ error: "No entries provided" });
  }
  try {
    for (const e of entries) {
      await db.query(
        `INSERT INTO budget_data (department_id, account_id, period_id, scenario_id, amount)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE amount = VALUES(amount), updated_at = NOW()`,
        [e.department_id, e.account_id, e.period_id, e.scenario_id, e.amount]
      );
    }
    res.status(201).json({ message: `${entries.length} records saved successfully` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
