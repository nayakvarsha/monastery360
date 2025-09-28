import express from "express";
console.log("🚦 Minimal test-server loaded");

const app = express();
const PORT = 4000;

app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`🚀 Minimal test-server running at http://localhost:${PORT}`);
});
