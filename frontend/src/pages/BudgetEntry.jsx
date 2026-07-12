import React, { useEffect, useState } from "react";
import axios from "axios";
import "./BudgetEntry.css";

export default function BudgetEntry() {
  const [departments, setDepartments] = useState([]);
  const [accounts,    setAccounts]    = useState([]);
  const [periods,     setPeriods]     = useState([]);
  const [scenarios,]                  = useState([
    { id: 1, name: "Budget" },
    { id: 2, name: "Actual" },
    { id: 3, name: "Forecast" }
  ]);

  const [form, setForm] = useState({
    department_id: "", account_id: "", scenario_id: "1"
  });
  const [amounts, setAmounts]     = useState({});   // { period_id: amount }
  const [saving,  setSaving]      = useState(false);
  const [message, setMessage]     = useState("");

  useEffect(() => {
    axios.get("/api/departments").then(r => setDepartments(r.data));
    axios.get("/api/accounts").then(r => setAccounts(r.data));
    axios.get("/api/periods").then(r => setPeriods(r.data));
  }, []);

  // Load existing data when filters change
  useEffect(() => {
    if (!form.department_id || !form.account_id || !form.scenario_id) return;
    const scenario = scenarios.find(s => s.id === parseInt(form.scenario_id))?.name;
    axios.get(`/api/budget-data?department_id=${form.department_id}&account_id=${form.account_id}&scenario=${scenario}&year=2024`)
      .then(r => {
        const map = {};
        r.data.forEach(row => {
          const p = periods.find(p => p.month_name === row.month_name && p.year === row.year);
          if (p) map[p.id] = row.amount;
        });
        setAmounts(map);
      });
  }, [form.department_id, form.account_id, form.scenario_id, periods]);

  const handleSave = async () => {
    if (!form.department_id || !form.account_id) {
      setMessage("❌ Please select Department and Account first.");
      return;
    }
    setSaving(true);
    setMessage("");
    const entries = Object.entries(amounts)
      .filter(([, v]) => v !== "" && v !== undefined)
      .map(([period_id, amount]) => ({
        department_id: parseInt(form.department_id),
        account_id:    parseInt(form.account_id),
        period_id:     parseInt(period_id),
        scenario_id:   parseInt(form.scenario_id),
        amount:        parseFloat(amount) || 0,
      }));
    try {
      await axios.post("/api/budget-data/bulk", { entries });
      setMessage(`✅ ${entries.length} records saved successfully!`);
    } catch {
      setMessage("❌ Failed to save. Check backend connection.");
    }
    setSaving(false);
  };

  const totalAmount = Object.values(amounts).reduce((s, v) => s + (parseFloat(v) || 0), 0);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Budget Entry</h1>
        <span className="page-sub">Enter data by Department, Account & Scenario — like an EPBCS Planning Form</span>
      </div>

      {/* Filter Row */}
      <div className="entry-filters">
        <div className="filter-group">
          <label>Department (Entity)</label>
          <select value={form.department_id} onChange={e => setForm({ ...form, department_id: e.target.value })}>
            <option value="">Select Department</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label>Account</label>
          <select value={form.account_id} onChange={e => setForm({ ...form, account_id: e.target.value })}>
            <option value="">Select Account</option>
            {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({a.type})</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label>Scenario</label>
          <select value={form.scenario_id} onChange={e => setForm({ ...form, scenario_id: e.target.value })}>
            {scenarios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {/* Monthly Input Grid — like EPBCS planning form */}
      <div className="entry-grid-card">
        <div className="entry-grid-header">
          <span>Monthly Input Grid — FY 2024</span>
          <span className="total-badge">Total: ₹{totalAmount.toLocaleString("en-IN")}</span>
        </div>
        <div className="entry-grid">
          {periods.map(p => (
            <div key={p.id} className="period-cell">
              <label>{p.month_name}</label>
              <input
                type="number"
                placeholder="0"
                value={amounts[p.id] || ""}
                onChange={e => setAmounts({ ...amounts, [p.id]: e.target.value })}
              />
            </div>
          ))}
        </div>
      </div>

      {message && <div className="entry-message">{message}</div>}

      <button className="save-btn" onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "💾 Save Data"}
      </button>

      <div className="epm-note">
        💡 <strong>EPM Concept:</strong> This form simulates an EPBCS Planning Form — each cell represents an intersection
        of Entity × Account × Period × Scenario, identical to how Essbase stores data.
      </div>
    </div>
  );
}
