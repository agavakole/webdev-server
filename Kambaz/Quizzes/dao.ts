import { v4 as uuidv4 } from "uuid";
import QuizModel from "./model";
import QuizAttemptModel from "./attempt-model";

export default function QuizzesDao() {
  const findQuizzesForCourse = (courseId) =>
    QuizModel.find({ course: courseId }).sort({ title: 1 }).lean();

  const findQuizById = (quizId) =>
    QuizModel.findById(quizId).lean();

  const createQuiz = async (courseId) => {
    const quiz = new QuizModel({
      _id: uuidv4(),
      course: courseId,
    });
    await quiz.save();
    return quiz.toObject();
  };

  const updateQuiz = async (quizId, updates) => {
    const { _id, course, ...quizUpdates } = updates;
    if (quizUpdates.questions) {
      quizUpdates.points = quizUpdates.questions.reduce(
        (total, question) => total + Number(question.points || 0),
        0
      );
    }
    await QuizModel.updateOne(
      { _id: quizId },
      { $set: quizUpdates }
    );
    return QuizModel.findById(quizId).lean();
  };

  const deleteQuiz = async (quizId) => {
    await QuizAttemptModel.deleteMany({ quiz: quizId });
    return QuizModel.deleteOne({ _id: quizId });
  };

  const findAttemptsForStudent = (quizId, studentId) =>
    QuizAttemptModel.find({ quiz: quizId, student: studentId })
      .sort({ submittedAt: -1 })
      .lean();

  const gradeAnswer = (question, answer) => {
    if (question.type === "MULTIPLE_CHOICE" || question.type === "TRUE_FALSE") {
      return String(answer) === String(question.correctAnswer);
    }
    if (question.type === "FILL_BLANK") {
      const submitted = String(answer || "").trim().toLowerCase();
      return (question.acceptableAnswers || []).some(
        (item) => String(item).trim().toLowerCase() === submitted
      );
    }
    return false;
  };

  const submitAttempt = async (quiz, studentId, answers) => {
    const previousAttempts = await QuizAttemptModel.countDocuments({
      quiz: quiz._id,
      student: studentId,
    });
    const maxAttempts = quiz.multipleAttempts ? Number(quiz.allowedAttempts || 1) : 1;
    if (previousAttempts >= maxAttempts) {
      return { error: "No attempts remaining" };
    }

    const results = (quiz.questions || []).map((question) => {
      const submitted = answers.find((item) => item.questionId === question._id);
      const answer = submitted ? submitted.answer : "";
      const correct = gradeAnswer(question, answer);
      return {
        questionId: question._id,
        answer,
        correct,
        pointsEarned: correct ? Number(question.points || 0) : 0,
      };
    });

    const score = results.reduce((total, item) => total + item.pointsEarned, 0);
    const attempt = new QuizAttemptModel({
      _id: uuidv4(),
      quiz: quiz._id,
      student: studentId,
      answers: results,
      score,
      pointsPossible: Number(quiz.points || 0),
      submittedAt: new Date().toISOString(),
    });
    await attempt.save();
    return attempt.toObject();
  };

  return {
    findQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    findAttemptsForStudent,
    submitAttempt,
  };
}
