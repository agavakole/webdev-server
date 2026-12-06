import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    _id: { type: String },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    points: { type: Number, default: 0 },
    due: { type: String, default: "" },
    available: { type: String, default: "" },
    course: { type: String, required: true, ref: "CourseModel" }
  },
  { collection: "assignments" }
);

const AssignmentModel =
  mongoose.models.AssignmentModel ||
  mongoose.model("AssignmentModel", assignmentSchema);

export default AssignmentModel;
