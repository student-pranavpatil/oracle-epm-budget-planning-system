# 📊 Oracle EPM Budget Planning System

A full-stack web application that simulates Oracle EPBCS / Essbase concepts using the MERN stack (MySQL instead of MongoDB).

Built by **Pranav Prakash Patil** as an EPM portfolio project.

---

## 🧠 EPM Concepts Demonstrated

| EPM Concept           | Implementation                          |
|-----------------------|-----------------------------------------|
| Entity Dimension      | Departments table (MySQL)               |
| Account Dimension     | Accounts table (MySQL)                  |
| Period Dimension      | Periods table — Jan to Dec              |
| Scenario Dimension    | Budget / Actual / Forecast              |
| Essbase Data Cell     | Intersection of all 4 dimensions        |
| EPBCS Planning Form   | Monthly budget entry grid               |
| Variance Analysis     | Budget vs Actual with RAG status        |
| Rolling Forecast      | Trend-based projection engine           |
| Conditional Formatting| RAG (Red / Amber / Green) status        |

---

## 🛠️ Tech Stack

| Layer     | Technology                  |
|-----------|-----------------------------|
| Frontend  | React.js, React Router, Recharts |
| Backend   | Node.js, Express.js         |
| Database  | MySQL                        |
| HTTP      | Axios                        |

---

## 📁 Project Structure

```
epm-app/
├── backend/
│   ├── routes/
│   │   ├── departments.js   → Entity dimension API
│   │   ├── accounts.js      → Account dimension API
│   │   ├── periods.js       → Period dimension API
│   │   ├── budgetData.js    → Data cell API (CRUD)
│   │   ├── variance.js      → Budget vs Actual analysis
│   │   ├── forecast.js      → Rolling forecast engine
│   │   └── dashboard.js     → KPI summary API
│   ├── db.js                → MySQL connection pool
│   ├── server.js            → Express server entry
│   ├── schema.sql           → DB schema + sample data
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── App.jsx
        ├── index.js
        ├── components/
        │   ├── Sidebar.jsx
        │   └── Sidebar.css
        ├── pages/
        │   ├── Dashboard.jsx    → KPI cards + charts
        │   ├── BudgetEntry.jsx  → Planning form
        │   ├── Variance.jsx     → Variance report + RAG
        │   ├── Forecast.jsx     → Rolling forecast
        │   └── Dimensions.jsx   → Manage dimensions
        └── styles/
            ├── index.css
            └── App.css
```

---

## 🚀 Setup & Run

### Step 1 — Prerequisites
- Node.js v18+ installed
- MySQL installed and running

### Step 2 — Database Setup
```bash
# Open MySQL and run the schema file
mysql -u root -p < backend/schema.sql
```

### Step 3 — Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create your .env file
cp .env.example .env

# Edit .env with your MySQL credentials
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=epm_budget_db

# Start backend server
npm start
# Server runs on http://localhost:5000
```

### Step 4 — Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start React app
npm start
# App opens at http://localhost:3000
```

### Step 5 — Open the App
Visit **http://localhost:3000** in your browser.

---

## 📱 Pages & Features

| Page            | Features                                              |
|-----------------|-------------------------------------------------------|
| **Dashboard**   | KPI cards, monthly trend chart, dept bar chart, RAG   |
| **Budget Entry**| Planning form — enter Budget/Actual/Forecast by month |
| **Variance**    | Budget vs Actual table + RAG status + bar chart       |
| **Forecast**    | Rolling forecast — actuals + trend projection + chart |
| **Dimensions**  | Add/view Departments and Accounts                     |

---

## 🔌 API Endpoints

| Method | Endpoint                  | Description                  |
|--------|---------------------------|------------------------------|
| GET    | /api/departments          | List all departments         |
| POST   | /api/departments          | Add new department           |
| GET    | /api/accounts             | List all accounts            |
| POST   | /api/accounts             | Add new account              |
| GET    | /api/periods              | List all periods             |
| GET    | /api/budget-data          | Get data (with filters)      |
| POST   | /api/budget-data          | Save single data cell        |
| POST   | /api/budget-data/bulk     | Save multiple cells at once  |
| GET    | /api/variance             | Variance report with RAG     |
| GET    | /api/variance/summary     | Dept-level variance totals   |
| GET    | /api/forecast             | Rolling forecast data        |
| GET    | /api/dashboard            | KPIs + chart data            |

---

## 💡 Resume Description

> **Financial Planning & Budgeting Application — Oracle EPM Simulation (MERN Stack)**
> - Built a full-stack budgeting application simulating Oracle EPBCS planning workflows using React.js, Node.js, Express, and MySQL
> - Modelled financial dimensions (Entity, Account, Period, Scenario) in MySQL, mirroring Essbase multidimensional cube architecture
> - Implemented Budget vs Actual variance analysis with automated RAG (Red/Amber/Green) status reporting across 12-month periods
> - Designed planning forms and a rolling forecast engine covering full-year projections based on actual data trends
> - Deployed interactive dashboard with KPI cards and Recharts visualizations for financial performance monitoring
