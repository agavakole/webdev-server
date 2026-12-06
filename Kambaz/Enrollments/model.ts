import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
  {
    _id: { type: String },
    user: { type: String, ref: "UserModel", required: true },
    course: { type: String, ref: "CourseModel", required: true },
    grade: { type: Number, default: 0 },
    letterGrade: { type: String, default: "" },
    enrollmentDate: { type: String, default: "" },
    status: { type: String, default: "ENROLLED" }
  },
  { collection: "enrollments" }
);

const EnrollmentModel =
  mongoose.models.EnrollmentModel ||
  mongoose.model("EnrollmentModel", enrollmentSchema);

export default EnrollmentModel;
