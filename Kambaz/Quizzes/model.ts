import mongoose from "mongoose";

const quizSchema = new mongoose.Schema(
  {
    _id: { type: String },
    course: { type: String, required: true, ref: "CourseModel" },
    title: { type: String, default: "New Quiz" },
    description: { type: String, default: "" },
    published: { type: Boolean, default: false },
    quizType: { type: String, default: "Graded Quiz" },
    assignmentGroup: { type: String, default: "Quizzes" },
    shuffleAnswers: { type: Boolean, default: true },
    timeLimit: { type: Number, default: 20 },
    multipleAttempts: { type: Boolean, default: false },
    allowedAttempts: { type: Number, default: 1 },
    showCorrectAnswers: { type: String, default: "After the last attempt" },
    accessCode: { type: String, default: "" },
    oneQuestionAtATime: { type: Boolean, default: true },
    webcamRequired: { type: Boolean, default: false },
    lockQuestionsAfterAnswering: { type: Boolean, default: false },
    dueDate: { type: String, default: "" },
    availableDate: { type: String, default: "" },
    untilDate: { type: String, default: "" },
    questions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    points: { type: Number, default: 0 },
  },
  { collection: "quizzes", versionKey: false }
);

const QuizModel = mongoose.model("QuizModel", quizSchema);

export default QuizModel;
