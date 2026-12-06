import mongoose from "mongoose";

const quizAttemptSchema = new mongoose.Schema(
  {
    _id: { type: String },
    quiz: { type: String, required: true, ref: "QuizModel" },
    student: { type: String, required: true, ref: "UserModel" },
    answers: { type: [mongoose.Schema.Types.Mixed], default: [] },
    score: { type: Number, default: 0 },
    pointsPossible: { type: Number, default: 0 },
    submittedAt: { type: String, required: true },
  },
  { collection: "quizAttempts", versionKey: false }
);

quizAttemptSchema.index({ quiz: 1, student: 1, submittedAt: -1 });

const QuizAttemptModel = mongoose.model("QuizAttemptModel", quizAttemptSchema);

export default QuizAttemptModel;
