import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";

import typeDefs from "./typeDefs.js";
import resolvers from "./resolvers.js";
import { seedIfNeeded } from "./seed.js";
import { Monastery } from "./models/Monastery.js";

console.log("🚦 server.js loaded");

dotenv.config();

const PORT = process.env.PORT || 4000;
const USE_MONGO = (process.env.USE_MONGO || "false").toLowerCase() === "true";
const UPLOAD_DIR = process.env.UPLOAD_DIR || "./uploads";

// ensure upload dir
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safe = file.originalname.replace(/\s+/g, "_");
    cb(null, `${timestamp}_${safe}`);
  }
});
const upload = multer({ storage });

// Start Express
const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true }));

// Connect to Mongo if requested
async function connectMongo() {
  if (!USE_MONGO) return;
  try {
    await mongoose.connect(process.env.MONGO_URI, { });
    console.log("✅ Connected to MongoDB");
    // seed minimal data if none exists
    await seedIfNeeded();
  } catch (err) {
    console.error("Mongo connection error:", err);
    process.exit(1);
  }
}

// Apollo GraphQL Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
});
await server.start();
app.use("/graphql", expressMiddleware(server, { context: async ({ req }) => ({ req }) }));

// Simple REST health
app.get("/health", (req, res) => res.json({ ok: true }));

// REST: recognize endpoint - file upload
app.post("/recognize", upload.single("image"), async (req, res) => {
  try {
    // file saved to disk
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded (field name: image)" });

    // Here you would call your image recognition / AI model or external API.
    // We'll return a mocked response with location of saved file and some metadata.
    const response = {
      id: `artifact_${Date.now()}`,
      title: "Mocked Mural / Artifact",
      description: "This is a stubbed recognition result. Replace with AI model output.",
      filePath: path.relative(process.cwd(), file.path),
      translations: { en: "Mocked Mural", hi: "नकली भित्ति चित्र" },
      ar_overlays: [
        { type: "colorize", note: "Restore original pigments (mock)", coords: null }
      ],
    };

    // Optionally persist to DB if using Mongo
    if (USE_MONGO) {
      const m = await Monastery.findOne(); // just example - in real app link artifact to monastery
      // You can create an ArchiveItem model & save real data
      console.log("Mongo enabled: recognition stub saved (not persisted as archive in this scaffold).");
    }

    return res.json(response);
  } catch (err) {
    console.error("recognize error:", err);
    return res.status(500).json({ error: "Recognition failed", details: (err && err.message) || "" });
  }
});

// Expose uploads for development (serve statically)
app.use("/uploads", express.static(path.resolve(UPLOAD_DIR)));
// Start server after optional DB connect
console.log("⚡ Booting server, skipping Mongo:", USE_MONGO);

// Start server after optional DB connect
await connectMongo();
console.log("🟢 About to start server on port:", PORT);
app.listen(PORT, () => {
  console.log(`🚀 Server listening at http://localhost:${PORT}`);
  console.log(`📭 GraphQL endpoint: http://localhost:${PORT}/graphql`);
  console.log(`🔎 Recognize endpoint (POST): http://localhost:${PORT}/recognize (form field 'image')`);
});
