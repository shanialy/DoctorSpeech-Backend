import mongoose, { Schema, Document } from "mongoose";

const VideoSchema = new Schema({
  type: {
    type: String,
    enum: ["frontView", "fullView", "sideView"],
    required: true,
  },
  title: { type: String, default: "" },
  description: { type: String, default: "" }, // HTML string, same as before
  url: { type: String, required: true },
});

const ItemSchema = new Schema({
  letter: { type: String, required: true }, // "p", "/ð/", "/ʃ/", "Retroflex"
  hint: { type: String, default: null }, // "th", "sh" (small label above the symbol)
  acquisitionAge: { type: String, default: "" }, // TEXT now, e.g. "3 Years"
  videos: [VideoSchema],
});

const RowSchema = new Schema({
  place: { type: String, required: true }, // Bilabial, Alveolar, Retroflex ...
  items: [ItemSchema],
});

const CategorySchema = new Schema({
  name: { type: String, required: true }, // Stops (Plosives), Fricatives ...
  rows: [RowSchema],
});

export interface IResource extends Document {
  title: string;
  description: string;
  descriptions: string[];
  totalTasks: number;
  categories: any[];
}

const ResourceSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" }, // legacy, keeps old apps working
    descriptions: [{ type: String }], // NEW: bullet lines on the list card
    totalTasks: { type: Number, default: 0 },
    categories: [CategorySchema],
  },
  { timestamps: true },
);

// 3rd argument = exact collection name in Compass
export const LatestResourceModel = mongoose.model<IResource>(
  "Resource",
  ResourceSchema,
  "LatestResources",
);
