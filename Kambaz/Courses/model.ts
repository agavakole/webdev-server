import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    _id: { type: String },
    name: { type: String, required: true },
    number: { type: String, default: "" },
    credits: { type: Number, default: 0 },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    department: { type: String, default: "" },
    term: { type: String, default: "" }
  },
  { collection: "courses" }
);

const CourseModel =
  mongoose.models.CourseModel || mongoose.model("CourseModel", courseSchema);

export default CourseModel;
