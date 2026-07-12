const express = require("express");
const router  = express.Router();
const db      = require("../db");

// GET dashboard KPIs and chart data
router.get("/", async (req, res) => {
  const { year } = req.query;
  const selectedYear = parseInt(year) || 2024;
  try {
    // Total Budget vs Actual
    const [[totals]] = await db.query(`
      SELECT
        SUM(CASE WHEN s.name = 'Budget' THEN bd.amount ELSE 0 END) AS total_budget,
        SUM(CASE WHEN s.name = 'Actual' THEN bd.amount ELSE 0 END) AS total_actual
      FROM budget_data bd
      JOIN scenarios s ON bd.scenario_id = s.id
      JOIN periods   p ON bd.period_id   = p.id
      WHERE s.name IN ('Budget','Actual') AND p.year = ?
    `, [selectedYear]);

    // Monthly trend data (for line chart)
    const [monthlyTrend] = await db.query(`
      SELECT
        p.month_number,
        p.month_name,
        SUM(CASE WHEN s.name = 'Budget' THEN bd.amount ELSE 0 END) AS budget,
        SUM(CASE WHEN s.name = 'Actual' THEN bd.amount ELSE 0 END) AS actual
      FROM budget_data bd
      JOIN scenarios s ON bd.scenario_id = s.id
      JOIN periods   p ON bd.period_id   = p.id
      WHERE s.name IN ('Budget','Actual') AND p.year = ?
      GROUP BY p.month_number, p.month_name
      ORDER BY p.month_number
    `, [selectedYear]);

    // By department (for bar chart)
    const [byDepartment] = await db.query(`
      SELECT
        d.name AS department,
        SUM(CASE WHEN s.name = 'Budget' THEN bd.amount ELSE 0 END) AS budget,
        SUM(CASE WHEN s.name = 'Actual' THEN bd.amount ELSE 0 END) AS actual
      FROM budget_data bd
      JOIN departments d ON bd.department_id = d.id
      JOIN scenarios   s ON bd.scenario_id   = s.id
      JOIN periods     p ON bd.period_id     = p.id
      WHERE s.name IN ('Budget','Actual') AND p.year = ?
      GROUP BY d.id, d.name
      ORDER BY d.name
    `, [selectedYear]);

    // Count RAG flags
    const [ragCounts] = await db.query(`
      SELECT
        d.name AS department,
        a.name AS account,
        p.month_number,
        SUM(CASE WHEN s.name = 'Budget' THEN bd.amount ELSE 0 END) AS budget,
        SUM(CASE WHEN s.name = 'Actual' THEN bd.amount ELSE 0 END) AS actual
      FROM budget_data bd
      JOIN departments d ON bd.department_id = d.id
      JOIN accounts    a ON bd.account_id    = a.id
      JOIN periods     p ON bd.period_id     = p.id
      JOIN scenarios   s ON bd.scenario_id   = s.id
      WHERE s.name IN ('Budget','Actual') AND p.year = ?
      GROUP BY d.id, a.id, p.month_number
    `, [selectedYear]);

    let green = 0, amber = 0, red = 0;
    ragCounts.forEach(r => {
      const b = parseFloat(r.budget);
      const a = parseFloat(r.actual);
      if (b > 0 && a > 0) {
        const pct = Math.abs(((a - b) / b) * 100);
        if      (pct > 15) red++;
        else if (pct > 5)  amber++;
        else               green++;
      }
    });

    const totalBudget = parseFloat(totals.total_budget) || 0;
    const totalActual = parseFloat(totals.total_actual) || 0;
    const variance    = (totalActual - totalBudget).toFixed(2);
    const variancePct = totalBudget > 0
      ? (((totalActual - totalBudget) / totalBudget) * 100).toFixed(2)
      : 0;

    res.json({
      kpis: {
        total_budget:   totalBudget,
        total_actual:   totalActual,
        variance,
        variance_pct:   variancePct,
        rag_green:      green,
        rag_amber:      amber,
        rag_red:        red,
      },
      monthly_trend: monthlyTrend,
      by_department: byDepartment,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
