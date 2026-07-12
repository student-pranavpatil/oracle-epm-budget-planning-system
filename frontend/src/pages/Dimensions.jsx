import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Dimensions.css";

export default function Dimensions() {
  const [departments, setDepartments] = useState([]);
  const [accounts,    setAccounts]    = useState([]);
  const [deptForm,    setDeptForm]    = useState({ code: "", name: "" });
  const [accForm,     setAccForm]     = useState({ code: "", name: "", type: "Expense" });
  const [deptMsg,     setDeptMsg]     = useState("");
  const [accMsg,      setAccMsg]      = useState("");

  const loadDepts = () => axios.get("/api/departments").then(r => setDepartments(r.data));
  const loadAccts = () => axios.get("/api/accounts").then(r => setAccounts(r.data));

  useEffect(() => { loadDepts(); loadAccts(); }, []);

  const saveDept = async () => {
    if (!deptForm.code || !deptForm.name) { setDeptMsg("❌ Fill all fields."); return; }
    try {
      await axios.post("/api/departments", deptForm);
      setDeptMsg("✅ Department added!"); setDeptForm({ code: "", name: "" }); loadDepts();
    } catch { setDeptMsg("❌ Error — code may already exist."); }
  };

  const saveAcc = async () => {
    if (!accForm.code || !accForm.name) { setAccMsg("❌ Fill all fields."); return; }
    try {
      await axios.post("/api/accounts", accForm);
      setAccMsg("✅ Account added!"); setAccForm({ code: "", name: "", type: "Expense" }); loadAccts();
    } catch { setAccMsg("❌ Error — code may already exist."); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dimensions</h1>
        <span className="page-sub">Manage EPM Dimensions — Entity, Account, Period, Scenario</span>
      </div>

      <div className="dim-legend">
        <div className="dim-pill blue">Entity → Departments</div>
        <div className="dim-pill green">Account → Accounts</div>
        <div className="dim-pill purple">Period → Jan–Dec (fixed)</div>
        <div className="dim-pill orange">Scenario → Budget / Actual / Forecast (fixed)</div>
      </div>

      <div className="dim-grid">
        {/* Department / Entity Dimension */}
        <div className="dim-card">
          <h2>🏢 Entity Dimension — Departments</h2>
          <div className="dim-form">
            <input placeholder="Code (e.g. FIN)" value={deptForm.code}
              onChange={e => setDeptForm({ ...deptForm, code: e.target.value.toUpperCase() })} />
            <input placeholder="Department Name" value={deptForm.name}
              onChange={e => setDeptForm({ ...deptForm, name: e.target.value })} />
            <button onClick={saveDept}>+ Add</button>
          </div>
          {deptMsg && <div className="dim-msg">{deptMsg}</div>}
          <table className="dim-table">
            <thead><tr><th>Code</th><th>Name</th></tr></thead>
            <tbody>
              {departments.map(d => (
                <tr key={d.id}><td><span className="code-badge">{d.code}</span></td><td>{d.name}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Account Dimension */}
        <div className="dim-card">
          <h2>📒 Account Dimension</h2>
          <div className="dim-form">
            <input placeholder="Code (e.g. EXP006)" value={accForm.code}
              onChange={e => setAccForm({ ...accForm, code: e.target.value.toUpperCase() })} />
            <input placeholder="Account Name" value={accForm.name}
              onChange={e => setAccForm({ ...accForm, name: e.target.value })} />
            <select value={accForm.type} onChange={e => setAccForm({ ...accForm, type: e.target.value })}>
              <option>Revenue</option>
              <option>Expense</option>
              <option>Asset</option>
              <option>Liability</option>
            </select>
            <button onClick={saveAcc}>+ Add</button>
          </div>
          {accMsg && <div className="dim-msg">{accMsg}</div>}
          <table className="dim-table">
            <thead><tr><th>Code</th><th>Name</th><th>Type</th></tr></thead>
            <tbody>
              {accounts.map(a => (
                <tr key={a.id}>
                  <td><span className="code-badge">{a.code}</span></td>
                  <td>{a.name}</td>
                  <td><span className={`type-badge ${a.type.toLowerCase()}`}>{a.type}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Fixed: Period Dimension */}
        <div className="dim-card">
          <h2>📅 Period Dimension</h2>
          <p className="dim-info">Fixed: Jan 2024 – Dec 2024</p>
          <div className="period-grid">
            {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m,i) => (
              <div key={i} className="period-pill">{m} 2024</div>
            ))}
          </div>
        </div>

        {/* Fixed: Scenario Dimension */}
        <div className="dim-card">
          <h2>🎯 Scenario Dimension</h2>
          <p className="dim-info">Fixed: 3 scenarios</p>
          <div className="scenario-list">
            <div className="scenario-item blue">📋 Budget — Annual plan entered before the year</div>
            <div className="scenario-item green">✅ Actual — Real figures from transactions</div>
            <div className="scenario-item purple">🔮 Forecast — Trend-based future projection</div>
          </div>
        </div>
      </div>

      <div className="epm-note">
        💡 <strong>EPM Concept:</strong> These 4 dimensions (Entity, Account, Period, Scenario) form the core of
        an Essbase/EPBCS cube. Every data cell is the intersection of all 4 — exactly like a multidimensional database.
      </div>
    </div>
  );
}
