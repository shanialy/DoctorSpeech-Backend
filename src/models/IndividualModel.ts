import { Schema, model } from "mongoose";

const IndividualSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "Latestuser",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    age: {
      type: Number,
      required: true,
    },

    grade: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

IndividualSchema.index({ userId: 1, name: 1 });

const IndividualModel = model("Individual", IndividualSchema);

export default IndividualModel;
