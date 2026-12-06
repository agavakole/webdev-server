import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema(
  {
    _id: { type: String },
    name: { type: String, default: "" },
    description: { type: String, default: "" },
    module: { type: String, default: "" }
  },
  { _id: false }
);

const moduleSchema = new mongoose.Schema(
  {
    _id: { type: String },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    course: { type: String, required: true },
    lessons: { type: [lessonSchema], default: [] }
  },
  { collection: "modules" }
);

const ModuleModel =
  mongoose.models.ModuleModel || mongoose.model("ModuleModel", moduleSchema);

export default ModuleModel;
