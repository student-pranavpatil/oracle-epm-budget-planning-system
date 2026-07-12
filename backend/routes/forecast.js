const express = require("express");
const router  = express.Router();
const db      = require("../db");

// GET rolling forecast
// EPM Concept: Uses actuals for completed months, calculates trend for remaining months
router.get("/", async (req, res) => {
  const { department_id, account_id, year } = req.query;
  const selectedYear = parseInt(year) || 2024;

  try {
    // Fetch all Budget and Actual data
    let query = `
      SELECT
        d.name AS department,
        a.name AS account,
        a.type AS account_type,
        p.month_number,
        p.month_name,
        SUM(CASE WHEN s.name = 'Budget' THEN bd.amount ELSE 0 END) AS budget,
        SUM(CASE WHEN s.name = 'Actual' THEN bd.amount ELSE 0 END) AS actual
      FROM budget_data bd
      JOIN departments d ON bd.department_id = d.id
      JOIN accounts    a ON bd.account_id    = a.id
      JOIN periods     p ON bd.period_id     = p.id
      JOIN scenarios   s ON bd.scenario_id   = s.id
      WHERE s.name IN ('Budget','Actual') AND p.year = ?
    `;
    const params = [selectedYear];
    if (department_id) { query += " AND bd.department_id = ?"; params.push(department_id); }
    if (account_id)    { query += " AND bd.account_id = ?";    params.push(account_id); }

    query += `
      GROUP BY d.name, a.name, a.type, p.month_number, p.month_name
      ORDER BY d.name, a.name, p.month_number
    `;

    const [rows] = await db.query(query, params);

    // Group by department + account
    const grouped = {};
    rows.forEach(row => {
      const key = `${row.department}__${row.account}`;
      if (!grouped[key]) {
        grouped[key] = {
          department:   row.department,
          account:      row.account,
          account_type: row.account_type,
          months: {}
        };
      }
      grouped[key].months[row.month_number] = {
        month_name:   row.month_name,
        month_number: row.month_number,
        budget:       parseFloat(row.budget)  || 0,
        actual:       parseFloat(row.actual)  || 0,
      };
    });

    // Build forecast: actual where available, trend-based projection otherwise
    const forecast = Object.values(grouped).map(item => {
      const monthsWithActuals = Object.values(item.months).filter(m => m.actual > 0);
      const avgActual  = monthsWithActuals.length > 0
        ? monthsWithActuals.reduce((s, m) => s + m.actual, 0) / monthsWithActuals.length
        : 0;

      // Simple trend: last 3 months average growth rate
      let trendGrowth = 0;
      if (monthsWithActuals.length >= 3) {
        const last3 = monthsWithActuals.slice(-3);
        trendGrowth = (last3[2].actual - last3[0].actual) / (last3[0].actual || 1) / 2;
      }

      const forecastMonths = Array.from({ length: 12 }, (_, i) => {
        const mNum  = i + 1;
        const mData = item.months[mNum] || { month_name: `Month ${mNum}`, month_number: mNum, budget: 0, actual: 0 };
        let forecastAmt;

        if (mData.actual > 0) {
          forecastAmt = mData.actual; // Use actual if available
        } else {
          // Rolling forecast: avg + trend projection
          forecastAmt = avgActual * (1 + trendGrowth * (mNum - monthsWithActuals.length));
          forecastAmt = Math.max(0, forecastAmt);
        }

        return {
          month_number: mNum,
          month_name:   mData.month_name,
          budget:       mData.budget,
          actual:       mData.actual,
          forecast:     parseFloat(forecastAmt.toFixed(2)),
          is_projected: mData.actual === 0,
        };
      });

      const totalBudget   = forecastMonths.reduce((s, m) => s + m.budget,   0);
      const totalActual   = forecastMonths.reduce((s, m) => s + m.actual,   0);
      const totalForecast = forecastMonths.reduce((s, m) => s + m.forecast, 0);

      return {
        department:    item.department,
        account:       item.account,
        account_type:  item.account_type,
        months:        forecastMonths,
        total_budget:  parseFloat(totalBudget.toFixed(2)),
        total_actual:  parseFloat(totalActual.toFixed(2)),
        total_forecast:parseFloat(totalForecast.toFixed(2)),
      };
    });

    res.json(forecast);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
