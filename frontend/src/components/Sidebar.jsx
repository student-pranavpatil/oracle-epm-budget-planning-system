import React from "react";
import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const nav = [
  { to: "/",           icon: "📊", label: "Dashboard"      },
  { to: "/budget",     icon: "📝", label: "Budget Entry"   },
  { to: "/variance",   icon: "📉", label: "Variance Report"},
  { to: "/forecast",   icon: "🔮", label: "Forecast"       },
  { to: "/dimensions", icon: "🗂️",  label: "Dimensions"    },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">⚡</span>
        <div>
          <div className="brand-title">Oracle EPM</div>
          <div className="brand-sub">Budget Planning</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {nav.map(n => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === "/"}
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
          >
            <span className="nav-icon">{n.icon}</span>
            <span className="nav-label">{n.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-badge">EPM Concept Project</div>
        <div className="sidebar-built">Built by Pranav Patil</div>
      </div>
    </aside>
  );
}
