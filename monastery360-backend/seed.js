import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { Monastery } from "./models/Monastery.js";
import { monasteries as sampleMonasteries } from "./sampleData.js";

export async function seedIfNeeded() {
  try {
    const count = await Monastery.countDocuments();
    if (count === 0) {
      console.log("Seeding monasteries...");
      await Monastery.insertMany(sampleMonasteries.map(m => ({ ...m })));
      console.log("Seed complete.");
    } else {
      console.log("Mongo DB already seeded.");
    }
  } catch (err) {
    console.error("Seed error:", err);
    throw err;
  }
}

// Allow running directly
if (import.meta.url.endsWith("seed.js")) {
  (async () => {
    await mongoose.connect(process.env.MONGO_URI);
    await seedIfNeeded();
    process.exit(0);
  })();
}
