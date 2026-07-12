-- ============================================================
-- EPM Budget Planning System — MySQL Schema
-- EPM Concept Mapping:
--   departments  →  Entity Dimension   (like EPBCS Entity)
--   accounts     →  Account Dimension  (like EPBCS Account)
--   periods      →  Period Dimension   (like EPBCS Time)
--   scenarios    →  Scenario Dimension (Budget / Actual / Forecast)
--   budget_data  →  Fact Table         (like Essbase data cell)
-- ============================================================

CREATE DATABASE IF NOT EXISTS epm_budget_db;
USE epm_budget_db;

-- Entity Dimension: Departments
CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  parent_code VARCHAR(20) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Account Dimension: Financial Accounts
CREATE TABLE IF NOT EXISTS accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  type ENUM('Revenue', 'Expense', 'Asset', 'Liability') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Period Dimension: Months (Jan–Dec)
CREATE TABLE IF NOT EXISTS periods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  month_number INT NOT NULL,
  month_name VARCHAR(20) NOT NULL,
  year INT NOT NULL,
  UNIQUE KEY uq_period (month_number, year)
);

-- Scenario Dimension: Budget / Actual / Forecast
CREATE TABLE IF NOT EXISTS scenarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name ENUM('Budget', 'Actual', 'Forecast') NOT NULL UNIQUE
);

-- Fact Table: Budget Data (the EPM data cell)
CREATE TABLE IF NOT EXISTS budget_data (
  id INT AUTO_INCREMENT PRIMARY KEY,
  department_id INT NOT NULL,
  account_id INT NOT NULL,
  period_id INT NOT NULL,
  scenario_id INT NOT NULL,
  amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id),
  FOREIGN KEY (account_id) REFERENCES accounts(id),
  FOREIGN KEY (period_id) REFERENCES periods(id),
  FOREIGN KEY (scenario_id) REFERENCES scenarios(id),
  UNIQUE KEY uq_cell (department_id, account_id, period_id, scenario_id)
);

-- ============================================================
-- SAMPLE DATA
-- ============================================================

-- Departments (Entity Dimension)
INSERT INTO departments (code, name) VALUES
('CORP',   'Corporate'),
('SALES',  'Sales'),
('MKTG',   'Marketing'),
('IT',     'Information Technology'),
('HR',     'Human Resources'),
('OPS',    'Operations');

-- Accounts (Account Dimension)
INSERT INTO accounts (code, name, type) VALUES
('REV001', 'Product Revenue',       'Revenue'),
('REV002', 'Service Revenue',       'Revenue'),
('EXP001', 'Salaries & Wages',      'Expense'),
('EXP002', 'Marketing & Advertising','Expense'),
('EXP003', 'Travel & Expenses',     'Expense'),
('EXP004', 'Software & Tools',      'Expense'),
('EXP005', 'Office & Admin',        'Expense');

-- Periods (Jan–Dec 2024)
INSERT INTO periods (month_number, month_name, year) VALUES
(1,'January',2024),(2,'February',2024),(3,'March',2024),
(4,'April',2024),(5,'May',2024),(6,'June',2024),
(7,'July',2024),(8,'August',2024),(9,'September',2024),
(10,'October',2024),(11,'November',2024),(12,'December',2024);

-- Scenarios
INSERT INTO scenarios (name) VALUES ('Budget'), ('Actual'), ('Forecast');

-- Budget Data — Sales dept, Product Revenue (Budget)
INSERT INTO budget_data (department_id, account_id, period_id, scenario_id, amount) VALUES
(2,1,1,1,150000),(2,1,2,1,155000),(2,1,3,1,160000),
(2,1,4,1,165000),(2,1,5,1,170000),(2,1,6,1,175000),
(2,1,7,1,180000),(2,1,8,1,185000),(2,1,9,1,190000),
(2,1,10,1,195000),(2,1,11,1,200000),(2,1,12,1,210000);

-- Budget Data — Sales dept, Product Revenue (Actual)
INSERT INTO budget_data (department_id, account_id, period_id, scenario_id, amount) VALUES
(2,1,1,2,145000),(2,1,2,2,158000),(2,1,3,2,162000),
(2,1,4,2,170000),(2,1,5,2,165000),(2,1,6,2,180000),
(2,1,7,2,178000),(2,1,8,2,190000),(2,1,9,2,195000),
(2,1,10,2,192000),(2,1,11,2,205000),(2,1,12,2,215000);

-- Budget Data — IT dept, Software & Tools (Budget)
INSERT INTO budget_data (department_id, account_id, period_id, scenario_id, amount) VALUES
(4,6,1,1,20000),(4,6,2,1,20000),(4,6,3,1,22000),
(4,6,4,1,22000),(4,6,5,1,22000),(4,6,6,1,25000),
(4,6,7,1,25000),(4,6,8,1,25000),(4,6,9,1,28000),
(4,6,10,1,28000),(4,6,11,1,28000),(4,6,12,1,30000);

-- Budget Data — IT dept, Software & Tools (Actual)
INSERT INTO budget_data (department_id, account_id, period_id, scenario_id, amount) VALUES
(4,6,1,2,21000),(4,6,2,2,19500),(4,6,3,2,23000),
(4,6,4,2,22500),(4,6,5,2,24000),(4,6,6,2,26000),
(4,6,7,2,24500),(4,6,8,2,27000),(4,6,9,2,29000),
(4,6,10,2,28500),(4,6,11,2,30000),(4,6,12,2,31000);

-- Budget Data — HR dept, Salaries (Budget)
INSERT INTO budget_data (department_id, account_id, period_id, scenario_id, amount) VALUES
(5,3,1,1,80000),(5,3,2,1,80000),(5,3,3,1,80000),
(5,3,4,1,85000),(5,3,5,1,85000),(5,3,6,1,85000),
(5,3,7,1,90000),(5,3,8,1,90000),(5,3,9,1,90000),
(5,3,10,1,95000),(5,3,11,1,95000),(5,3,12,1,95000);

-- Budget Data — HR dept, Salaries (Actual)
INSERT INTO budget_data (department_id, account_id, period_id, scenario_id, amount) VALUES
(5,3,1,2,82000),(5,3,2,2,81000),(5,3,3,2,80000),
(5,3,4,2,86000),(5,3,5,2,85000),(5,3,6,2,87000),
(5,3,7,2,91000),(5,3,8,2,90000),(5,3,9,2,92000),
(5,3,10,2,96000),(5,3,11,2,95000),(5,3,12,2,97000);
