const express = require("express");
const cors    = require("cors");
require("dotenv").config();

const departmentsRouter = require("./routes/departments");
const accountsRouter    = require("./routes/accounts");
const periodsRouter     = require("./routes/periods");
const budgetDataRouter  = require("./routes/budgetData");
const varianceRouter    = require("./routes/variance");
const forecastRouter    = require("./routes/forecast");
const dashboardRouter   = require("./routes/dashboard");

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/departments", departmentsRouter);
app.use("/api/accounts",    accountsRouter);
app.use("/api/periods",     periodsRouter);
app.use("/api/budget-data", budgetDataRouter);
app.use("/api/variance",    varianceRouter);
app.use("/api/forecast",    forecastRouter);
app.use("/api/dashboard",   dashboardRouter);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "EPM Budget Planning API is running ✅" });
});

app.listen(PORT, () => {
  console.log(`🚀 EPM Server running on http://localhost:${PORT}`);
});
