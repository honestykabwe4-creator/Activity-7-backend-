require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");
const app = express();
const origins = (process.env.CLIENT_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean);

app.use(cors({ origin(origin, callback) {
  if (!origin || origins.length === 0 || origins.includes(origin)) return callback(null, true);
  return callback(new Error("This browser origin is not allowed by the API."));
} }));
app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  const base = `${req.protocol}://${req.get("host")}`;
  res.type("html").status(200).send(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>IT Support Desk API</title>
<style>body{font:16px Arial,sans-serif;max-width:950px;margin:35px auto;padding:0 18px;color:#182943;background:#f3f6fb;line-height:1.5}section{background:white;border:1px solid #dce4ef;border-radius:12px;padding:20px;margin:16px 0}h1,h2{color:#17417b}a{color:#1764c0}code,pre{background:#edf2f8;padding:4px;border-radius:4px}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:9px;border-bottom:1px solid #ddd}th{background:#eaf0f8}pre{padding:14px;white-space:pre-wrap}</style></head><body>
<section><h1>IT Support Desk Management System API</h1><p>ICT251 Activity 7 Backend Development — Mulungushi University</p>
<p>Independent REST API for managing IT support requests.</p><p><b>API base URL:</b> <code>${base}</code></p>
<p><a href="/health">Health check</a> · <a href="/api/records">All records</a></p></section>
<section><h2>Data agreement</h2><p>Fields: id (database-generated), title (3–80 characters), category (2–40), description (5–300), status (Pending, In progress, Completed).</p>
<p>IT Support categories include Network, Software and Hardware. POST and PUT require all four editable fields; do not send id.</p>
<h3>Example JSON body</h3><pre>{
  "title": "Unable to connect to campus Wi-Fi",
  "category": "Network",
  "description": "My laptop detects the campus network but cannot connect to the internet.",
  "status": "Pending"
}</pre></section>
<section><h2>Required routes</h2><table><tr><th>Method</th><th>Route</th><th>Purpose</th></tr>
<tr><td>GET</td><td>/</td><td>This API guide</td></tr><tr><td>GET</td><td>/health</td><td>Server and database check</td></tr>
<tr><td>GET</td><td>/api/records</td><td>Read all records</td></tr><tr><td>GET</td><td>/api/records/:id</td><td>Read one record</td></tr>
<tr><td>POST</td><td>/api/records</td><td>Create a record</td></tr><tr><td>PUT</td><td>/api/records/:id</td><td>Update all editable fields</td></tr>
<tr><td>DELETE</td><td>/api/records/:id</td><td>Delete a record</td></tr></table></section>
<section><h2>Response codes</h2><p>200 success · 201 created · 400 invalid input, ID or malformed JSON · 404 missing record/route · 500 unexpected error · 503 database unavailable on health check.</p>
<p>An idle hosted service may need time to start.</p></section></body></html>`);
});
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "ok", message: "IT Support Desk API and database are responding." });
  } catch (error) {
    console.error("Health check database error:", error);
    res.status(503).json({ status: "error", message: "The API is running, but the database is unavailable." });
  }
});
app.use("/api/records", require("./routes/records"));
app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Malformed JSON. Check the request body." });
  if (error.message === "This browser origin is not allowed by the API.") return res.status(403).json({ message: error.message });
  console.error("Unexpected API error:", error);
  res.status(500).json({ message: "An unexpected server error occurred." });
});
const port = process.env.PORT || 3000;
const server = app.listen(port, "0.0.0.0", () => console.log(`IT Support Desk API listening on port ${port}`));
async function shutdown() { server.close(async () => { await pool.end(); process.exit(0); }); }
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
