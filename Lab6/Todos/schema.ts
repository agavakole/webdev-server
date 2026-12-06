import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    _id: { type: String },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    completed: { type: Boolean, default: false },
  },
  { collection: "todos" }
);

export default schema;
