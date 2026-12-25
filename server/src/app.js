const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { router: habits } = require("./routes/habits");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) =>
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
app.use("/api/habits", habits);
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

// In production the API also serves the built React app (client/dist)
const dist = path.join(__dirname, "..", "..", "client", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
}

// One place that turns every error into clean JSON
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: Object.values(err.errors).map(e => e.message).join(", ") });
  }
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Body must be valid JSON" });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? "Something went wrong" : err.message });
});

module.exports = app;
