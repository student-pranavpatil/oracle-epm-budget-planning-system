import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import "./Forecast.css";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function Forecast() {
  const [forecastData, setForecastData] = useState([]);
  const [departments,  setDepartments]  = useState([]);
  const [accounts,     setAccounts]     = useState([]);
  const [filter,       setFilter]       = useState({ department_id: "", account_id: "" });
  const [loading,      setLoading]      = useState(true);
  const [selected,     setSelected]     = useState(null);

  useEffect(() => {
    axios.get("/api/departments").then(r => setDepartments(r.data));
    axios.get("/api/accounts").then(r => setAccounts(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ year: 2024, ...filter }).toString();
    axios.get(`/api/forecast?${params}`)
      .then(r => {
        setForecastData(r.data);
        if (r.data.length > 0) setSelected(0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [filter]);

  const current = selected !== null ? forecastData[selected] : null;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Rolling Forecast</h1>
        <span className="page-sub">Actuals + Trend Projection — EPM Forecasting Engine</span>
      </div>

      {/* Filters */}
      <div className="var-filters">
        <select value={filter.department_id} onChange={e => setFilter({ ...filter, department_id: e.target.value })}>
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select value={filter.account_id} onChange={e => setFilter({ ...filter, account_id: e.target.value })}>
          <option value="">All Accounts</option>
          {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="page-loading">Calculating forecast...</div>
      ) : forecastData.length === 0 ? (
        <div className="page-error">No forecast data available. Enter budget and actual data first.</div>
      ) : (
        <>
          {/* Record selector */}
          <div className="forecast-selector">
            {forecastData.map((f, i) => (
              <button
                key={i}
                className={`forecast-tab${selected === i ? " active" : ""}`}
                onClick={() => setSelected(i)}
              >
                {f.department} — {f.account}
              </button>
            ))}
          </div>

          {current && (
            <>
              {/* Summary KPIs */}
              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-label">Annual Budget</div>
                  <div className="kpi-value blue">{fmt(current.total_budget)}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">YTD Actual</div>
                  <div className="kpi-value green">{fmt(current.total_actual)}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Full-Year Forecast</div>
                  <div className="kpi-value purple">{fmt(current.total_forecast)}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Forecast vs Budget</div>
                  <div className={`kpi-value ${current.total_forecast >= current.total_budget ? "green" : "red"}`}>
                    {current.total_budget > 0
                      ? `${(((current.total_forecast - current.total_budget) / current.total_budget) * 100).toFixed(1)}%`
                      : "N/A"}
                  </div>
                </div>
              </div>

              {/* Area Chart */}
              <div className="chart-card">
                <h2>{current.department} — {current.account} — FY 2024 Forecast</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={current.months} margin={{ top: 10, right: 20, left: 20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="budgetGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#1F3864" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#1F3864" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#9b59b6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#9b59b6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#2ecc71" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#2ecc71" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month_name" tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => fmt(v)} />
                    <Legend />
                    <Area type="monotone" dataKey="budget"   stroke="#1F3864" fill="url(#budgetGrad)"   name="Budget"   strokeWidth={2} />
                    <Area type="monotone" dataKey="actual"   stroke="#2ecc71" fill="url(#actualGrad)"   name="Actual"   strokeWidth={2} />
                    <Area type="monotone" dataKey="forecast" stroke="#9b59b6" fill="url(#forecastGrad)" name="Forecast" strokeWidth={2} strokeDasharray="5 3" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Monthly Forecast Table */}
              <div className="table-card">
                <table className="var-table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Budget</th>
                      <th>Actual</th>
                      <th>Forecast</th>
                      <th>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {current.months.map((m, i) => (
                      <tr key={i} className={m.is_projected ? "projected-row" : ""}>
                        <td>{m.month_name}</td>
                        <td>{fmt(m.budget)}</td>
                        <td>{m.actual > 0 ? fmt(m.actual) : "—"}</td>
                        <td className="forecast-val">{fmt(m.forecast)}</td>
                        <td>
                          <span className={`type-badge ${m.is_projected ? "projected" : "actual"}`}>
                            {m.is_projected ? "📈 Projected" : "✅ Actual"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      <div className="epm-note">
        💡 <strong>EPM Concept:</strong> Rolling forecast uses actual data for completed months and trend-based
        projection for future months — exactly how EPBCS forecast scenarios work in real EPM implementations.
      </div>
    </div>
  );
}
