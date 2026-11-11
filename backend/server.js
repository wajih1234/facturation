require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/invoices", require("./routes/invoiceRoutes"));
app.use("/api/articles", require("./routes/articleRoutes"));
app.use("/api/transferts", require("./routes/transferts"));
app.use("/api/entrees", require("./routes/entrerRoutes"));
app.use("/api/prets", require("./routes/prets"));
app.use("/api/stats", require("./routes/statsRoutes"));
app.get("/", (req, res) => {
  res.send("API is running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));