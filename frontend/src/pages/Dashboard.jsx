import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import "./Dashboard.css";

const fmt = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function Dashboard() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/api/dashboard?year=2024")
      .then(r => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Loading dashboard...</div>;
  if (!data)   return <div className="page-error">Could not load dashboard. Is the backend running?</div>;

  const { kpis, monthly_trend, by_department } = data;
  const variancePositive = parseFloat(kpis.variance) >= 0;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <span className="page-sub">FY 2024 — Budget vs Actual Overview</span>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Budget</div>
          <div className="kpi-value blue">{fmt(kpis.total_budget)}</div>
          <div className="kpi-note">Annual plan</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Actual</div>
          <div className="kpi-value green">{fmt(kpis.total_actual)}</div>
          <div className="kpi-note">Year to date</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Variance</div>
          <div className={`kpi-value ${variancePositive ? "green" : "red"}`}>
            {variancePositive ? "+" : ""}{fmt(kpis.variance)}
          </div>
          <div className="kpi-note">{kpis.variance_pct}% vs budget</div>
        </div>
        <div className="kpi-card rag-card">
          <div className="kpi-label">RAG Status</div>
          <div className="rag-row">
            <span className="rag green">🟢 {kpis.rag_green}</span>
            <span className="rag amber">🟡 {kpis.rag_amber}</span>
            <span className="rag red">🔴 {kpis.rag_red}</span>
          </div>
          <div className="kpi-note">Budget cells within tolerance</div>
        </div>
      </div>

      {/* Monthly Trend Chart */}
      <div className="chart-card">
        <h2>Monthly Budget vs Actual</h2>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={monthly_trend} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month_name" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Legend />
            <Line type="monotone" dataKey="budget" stroke="#1F3864" strokeWidth={2} name="Budget" dot={{ r: 3 }} />
            <Line type="monotone" dataKey="actual" stroke="#2ecc71" strokeWidth={2} name="Actual" dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* By Department Bar Chart */}
      <div className="chart-card">
        <h2>Budget vs Actual by Department</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={by_department} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="department" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Legend />
            <Bar dataKey="budget" fill="#1F3864" name="Budget" radius={[4,4,0,0]} />
            <Bar dataKey="actual" fill="#2ecc71" name="Actual" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
