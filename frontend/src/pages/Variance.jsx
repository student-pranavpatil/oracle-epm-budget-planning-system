import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from "recharts";
import "./Variance.css";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const RAG = { Green: "🟢", Amber: "🟡", Red: "🔴" };

export default function Variance() {
  const [rows,       setRows]       = useState([]);
  const [summary,    setSummary]    = useState([]);
  const [departments,setDepartments]= useState([]);
  const [accounts,   setAccounts]   = useState([]);
  const [filter,     setFilter]     = useState({ department_id: "", account_id: "" });
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    axios.get("/api/departments").then(r => setDepartments(r.data));
    axios.get("/api/accounts").then(r => setAccounts(r.data));
    axios.get("/api/variance/summary?year=2024").then(r => setSummary(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ year: 2024, ...filter }).toString();
    axios.get(`/api/variance?${params}`)
      .then(r => { setRows(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [filter]);

  const ragCount = rows.reduce(
    (acc, r) => { acc[r.rag] = (acc[r.rag] || 0) + 1; return acc; },
    { Green: 0, Amber: 0, Red: 0 }
  );

  return (
    <div className="page">
      <div className="page-header">
        <h1>Variance Report</h1>
        <span className="page-sub">Budget vs Actual with RAG Status — EPM Variance Analysis</span>
      </div>

      {/* RAG Summary */}
      <div className="rag-summary">
        <div className="rag-box green"><span>🟢</span><strong>{ragCount.Green}</strong><span>On Track</span></div>
        <div className="rag-box amber"><span>🟡</span><strong>{ragCount.Amber}</strong><span>At Risk</span></div>
        <div className="rag-box red"><span>🔴</span><strong>{ragCount.Red}</strong><span>Over Budget</span></div>
      </div>

      {/* Dept Summary Bar Chart */}
      {summary.length > 0 && (
        <div className="chart-card">
          <h2>Variance by Department</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={summary} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="department" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => fmt(v)} />
              <Legend />
              <Bar dataKey="total_budget" fill="#1F3864" name="Budget"   radius={[4,4,0,0]} />
              <Bar dataKey="total_actual" fill="#2ecc71" name="Actual"   radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Filters */}
      <div className="var-filters">
        <select
          value={filter.department_id}
          onChange={e => setFilter({ ...filter, department_id: e.target.value })}
        >
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select
          value={filter.account_id}
          onChange={e => setFilter({ ...filter, account_id: e.target.value })}
        >
          <option value="">All Accounts</option>
          {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>

      {/* Variance Table */}
      {loading ? (
        <div className="page-loading">Loading variance data...</div>
      ) : (
        <div className="table-card">
          <table className="var-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Account</th>
                <th>Month</th>
                <th>Budget</th>
                <th>Actual</th>
                <th>Variance</th>
                <th>Var %</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: "center", padding: "2rem", color: "#888" }}>
                  No data found. Add budget and actual data in Budget Entry first.
                </td></tr>
              ) : rows.map((r, i) => (
                <tr key={i} className={`rag-row-${r.rag.toLowerCase()}`}>
                  <td>{r.department}</td>
                  <td>{r.account}</td>
                  <td>{r.month_name}</td>
                  <td>{fmt(r.budget)}</td>
                  <td>{fmt(r.actual)}</td>
                  <td className={parseFloat(r.variance) >= 0 ? "pos" : "neg"}>
                    {parseFloat(r.variance) >= 0 ? "+" : ""}{fmt(r.variance)}
                  </td>
                  <td className={parseFloat(r.variance) >= 0 ? "pos" : "neg"}>
                    {r.variance_pct}%
                  </td>
                  <td className="rag-cell">
                    <span className={`rag-badge ${r.rag.toLowerCase()}`}>
                      {RAG[r.rag]} {r.rag}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="epm-note">
        💡 <strong>EPM Concept:</strong> RAG status mirrors EPBCS conditional formatting rules — Green (&lt;5% variance),
        Amber (5–15%), Red (&gt;15%). This is identical to how EPM analysts monitor budget performance.
      </div>
    </div>
  );
}
