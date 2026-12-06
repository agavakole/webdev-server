import { v4 as uuidv4 } from "uuid";

export default function QuizzesDao(db) {
  const findQuizzesForCourse = (courseId) =>
    db.quizzes.filter((quiz) => quiz.course === courseId);

  const findQuizById = (quizId) =>
    db.quizzes.find((quiz) => quiz._id === quizId);

  const createQuiz = (courseId) => {
    const quiz = {
      _id: uuidv4(),
      course: courseId,
      title: "New Quiz",
      description: "",
      published: false,
      quizType: "Graded Quiz",
      assignmentGroup: "Quizzes",
      shuffleAnswers: true,
      timeLimit: 20,
      multipleAttempts: false,
      allowedAttempts: 1,
      showCorrectAnswers: "After the last attempt",
      accessCode: "",
      oneQuestionAtATime: true,
      webcamRequired: false,
      lockQuestionsAfterAnswering: false,
      dueDate: "",
      availableDate: "",
      untilDate: "",
      questions: [],
      points: 0,
    };
    db.quizzes.push(quiz);
    return quiz;
  };

  const updateQuiz = (quizId, updates) => {
    const quiz = findQuizById(quizId);
    if (!quiz) return null;
    Object.assign(quiz, updates, { _id: quizId });
    quiz.points = (quiz.questions || []).reduce(
      (total, question) => total + Number(question.points || 0),
      0
    );
    return quiz;
  };

  const deleteQuiz = (quizId) => {
    db.quizzes = db.quizzes.filter((quiz) => quiz._id !== quizId);
    db.quizAttempts = db.quizAttempts.filter((attempt) => attempt.quiz !== quizId);
  };

  const findAttemptsForStudent = (quizId, studentId) =>
    db.quizAttempts
      .filter((attempt) => attempt.quiz === quizId && attempt.student === studentId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  const gradeAnswer = (question, answer) => {
    if (question.type === "MULTIPLE_CHOICE") {
      return String(answer) === String(question.correctAnswer);
    }
    if (question.type === "TRUE_FALSE") {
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

  const submitAttempt = (quiz, studentId, answers) => {
    const previousAttempts = findAttemptsForStudent(quiz._id, studentId);
    const maxAttempts = quiz.multipleAttempts ? Number(quiz.allowedAttempts || 1) : 1;
    if (previousAttempts.length >= maxAttempts) return { error: "No attempts remaining" };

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
    const attempt = {
      _id: uuidv4(),
      quiz: quiz._id,
      student: studentId,
      answers: results,
      score,
      pointsPossible: Number(quiz.points || 0),
      submittedAt: new Date().toISOString(),
    };
    db.quizAttempts.push(attempt);
    return attempt;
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
