const express = require("express");
const router  = express.Router();
const db      = require("../db");

// GET variance report (EPM: Budget vs Actual analysis)
// RAG Status: Green = within 5%, Amber = 5-15%, Red = >15% variance
router.get("/", async (req, res) => {
  const { department_id, account_id, year } = req.query;
  try {
    let query = `
      SELECT
        d.id   AS department_id,
        d.name AS department,
        a.id   AS account_id,
        a.name AS account,
        a.type AS account_type,
        p.month_number,
        p.month_name,
        p.year,
        SUM(CASE WHEN s.name = 'Budget' THEN bd.amount ELSE 0 END) AS budget,
        SUM(CASE WHEN s.name = 'Actual' THEN bd.amount ELSE 0 END) AS actual
      FROM budget_data bd
      JOIN departments d ON bd.department_id = d.id
      JOIN accounts    a ON bd.account_id    = a.id
      JOIN periods     p ON bd.period_id     = p.id
      JOIN scenarios   s ON bd.scenario_id   = s.id
      WHERE s.name IN ('Budget','Actual')
    `;
    const params = [];
    if (department_id) { query += " AND bd.department_id = ?"; params.push(department_id); }
    if (account_id)    { query += " AND bd.account_id = ?";    params.push(account_id); }
    if (year)          { query += " AND p.year = ?";           params.push(year); }

    query += `
      GROUP BY d.id, d.name, a.id, a.name, a.type, p.month_number, p.month_name, p.year
      ORDER BY p.month_number, d.name, a.name
    `;

    const [rows] = await db.query(query, params);

    // Calculate variance and RAG status
    const result = rows.map(row => {
      const budget   = parseFloat(row.budget)   || 0;
      const actual   = parseFloat(row.actual)   || 0;
      const variance = actual - budget;
      const variancePct = budget !== 0 ? ((variance / budget) * 100).toFixed(2) : 0;
      const absVarPct   = Math.abs(parseFloat(variancePct));

      let rag = "Green";
      if      (absVarPct > 15) rag = "Red";
      else if (absVarPct > 5)  rag = "Amber";

      return { ...row, budget, actual, variance: variance.toFixed(2), variance_pct: variancePct, rag };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET variance summary by department (totals)
router.get("/summary", async (req, res) => {
  const { year } = req.query;
  try {
    const [rows] = await db.query(`
      SELECT
        d.name AS department,
        SUM(CASE WHEN s.name = 'Budget' THEN bd.amount ELSE 0 END) AS total_budget,
        SUM(CASE WHEN s.name = 'Actual' THEN bd.amount ELSE 0 END) AS total_actual
      FROM budget_data bd
      JOIN departments d ON bd.department_id = d.id
      JOIN scenarios   s ON bd.scenario_id   = s.id
      JOIN periods     p ON bd.period_id     = p.id
      WHERE s.name IN ('Budget','Actual') AND p.year = ?
      GROUP BY d.id, d.name
      ORDER BY d.name
    `, [year || 2024]);

    const result = rows.map(row => {
      const variance    = (parseFloat(row.total_actual) - parseFloat(row.total_budget)).toFixed(2);
      const variancePct = row.total_budget > 0
        ? (((parseFloat(row.total_actual) - parseFloat(row.total_budget)) / parseFloat(row.total_budget)) * 100).toFixed(2)
        : 0;
      return { ...row, variance, variance_pct: variancePct };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
