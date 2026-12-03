require("dotenv").config();
const express = require("express");
const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");
const {collectFromYouTube, startScheduledCollector} = require("./collector");

const app = express();
app.use(express.json({limit:"1mb"}));

const dbPath = process.env.DATABASE_PATH || "./data/ethio-music.sqlite";
const absoluteDbPath = path.resolve(dbPath);
fs.mkdirSync(path.dirname(absoluteDbPath), {recursive:true});
const db = new Database(absoluteDbPath);
db.pragma("journal_mode = WAL");
db.exec(`
CREATE TABLE IF NOT EXISTS songs (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 title TEXT NOT NULL,
 artist TEXT NOT NULL DEFAULT '',
 album TEXT DEFAULT '',
 language TEXT DEFAULT 'Other',
 genre TEXT DEFAULT 'Modern',
 source TEXT NOT NULL,
 source_url TEXT NOT NULL UNIQUE,
 embed_url TEXT DEFAULT '',
 thumbnail_url TEXT DEFAULT '',
 published_at TEXT,
 channel_id TEXT DEFAULT '',
 channel_title TEXT DEFAULT '',
 status TEXT NOT NULL DEFAULT 'pending',
 collected_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS collector_runs (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 source TEXT NOT NULL,
 status TEXT NOT NULL,
 summary TEXT,
 created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

app.get("/api/health", (req,res)=>res.json({ok:true, service:"Ethio Music Hub API"}));
app.get("/api/songs", (req,res)=>{
  const status = req.query.status === "all" ? null : (req.query.status || "approved");
  const rows = status
    ? db.prepare("SELECT * FROM songs WHERE status = ? ORDER BY published_at DESC, id DESC LIMIT 500").all(status)
    : db.prepare("SELECT * FROM songs ORDER BY published_at DESC, id DESC LIMIT 500").all();
  res.json(rows);
});
app.get("/api/collector/status", (req,res)=>{
  const latest = db.prepare("SELECT * FROM collector_runs ORDER BY id DESC LIMIT 1").get() || null;
  const counts = db.prepare("SELECT status, COUNT(*) AS total FROM songs GROUP BY status").all();
  res.json({configured:Boolean(process.env.YOUTUBE_API_KEY), interval:process.env.COLLECTOR_INTERVAL || "0 */6 * * *", latest, counts});
});
app.post("/api/collector/run", async (req,res)=>{
  const token = process.env.ADMIN_COLLECTOR_TOKEN;
  if (!token) return res.status(503).json({error:"Set ADMIN_COLLECTOR_TOKEN in .env to enable manual collection."});
  if (req.get("x-admin-token") !== token) return res.status(401).json({error:"Unauthorized"});
  try {
    const result = await collectFromYouTube(db, process.env.YOUTUBE_API_KEY, {maxQueries:10});
    db.prepare("INSERT INTO collector_runs (source, status, summary) VALUES (?, ?, ?)")
      .run("YouTube", "success", JSON.stringify(result));
    res.json(result);
  } catch(error) {
    db.prepare("INSERT INTO collector_runs (source, status, summary) VALUES (?, ?, ?)")
      .run("YouTube", "error", error.message);
    res.status(500).json({error:error.message});
  }
});
app.post("/api/songs/:id/review", (req,res)=>{
  const token = process.env.ADMIN_COLLECTOR_TOKEN;
  if (!token || req.get("x-admin-token") !== token) return res.status(401).json({error:"Unauthorized"});
  const status = req.body.status;
  if (!["approved","rejected","removed"].includes(status)) return res.status(400).json({error:"Invalid status"});
  const result = db.prepare("UPDATE songs SET status=? WHERE id=?").run(status, req.params.id);
  if (!result.changes) return res.status(404).json({error:"Song not found"});
  res.json({ok:true});
});
app.use(express.static(path.resolve(__dirname, "..")));
app.get("*", (req,res)=>res.sendFile(path.resolve(__dirname, "..", "index.html")));

const port = Number(process.env.PORT || 3000);
app.listen(port, ()=>{
  console.log(`Ethio Music Hub running at http://localhost:${port}`);
  try {
    startScheduledCollector(db, process.env.YOUTUBE_API_KEY, process.env.COLLECTOR_INTERVAL);
    console.log("Scheduled YouTube collector started.");
  } catch(error) {
    console.error("Collector schedule not started:", error.message);
  }
});
