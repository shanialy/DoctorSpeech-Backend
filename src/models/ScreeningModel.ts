import { Schema, model } from "mongoose";

const SoundSchema = new Schema(
  {
    sound: {
      type: String,
      required: true,
    },

    positions: {
      type: [String],
      enum: ["initial", "medial", "final"],
      required: true,
      default: [],
    },
  },
  {
    _id: false,
  },
);

const ScreeningReportSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "Latestuser",
      required: true,
      index: true,
    },

    individualId: {
      type: Schema.Types.ObjectId,
      ref: "Individual",
      required: true,
      index: true,
    },

    // Individual information at the time of screening
    name: {
      type: String,
      required: true,
    },

    age: {
      type: Number,
      required: true,
    },

    grade: {
      type: String,
      required: true,
    },

    screenedAt: {
      type: Date,
      default: Date.now,
    },

    phonemes: {
      type: String,
      default: "",
    },

    positions: {
      type: String,
      default: "",
    },

    correctCount: {
      type: Number,
      default: 0,
    },

    notYetCount: {
      type: Number,
      default: 0,
    },

    description: {
      type: String,
      default: "",
    },

    sounds: {
      type: [SoundSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

ScreeningReportSchema.index({
  userId: 1,
  individualId: 1,
  screenedAt: -1,
});

const ScreeningReportModel = model("ScreeningReport", ScreeningReportSchema);

export default ScreeningReportModel;
