import mongoose from "mongoose";
const Schema = mongoose.Schema;

const MonasterySchema = new Schema({
  id: { type: String, unique: true },
  name: String,
  description: String,
  coords: [Number],
  thumbnail: String,
  panorama: String,
});

export const Monastery = mongoose.models.Monastery || mongoose.model("Monastery", MonasterySchema);
