import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar    from "./components/Sidebar";
import Dashboard  from "./pages/Dashboard";
import BudgetEntry from "./pages/BudgetEntry";
import Variance   from "./pages/Variance";
import Forecast   from "./pages/Forecast";
import Dimensions from "./pages/Dimensions";
import "./styles/App.css";

function App() {
  return (
    <Router>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/budget"    element={<BudgetEntry />} />
            <Route path="/variance"  element={<Variance />} />
            <Route path="/forecast"  element={<Forecast />} />
            <Route path="/dimensions" element={<Dimensions />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
