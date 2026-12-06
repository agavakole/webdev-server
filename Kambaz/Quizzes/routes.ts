import QuizzesDao from "./dao";

export default function QuizRoutes(app, db) {
  const dao = QuizzesDao(db);

  const currentUser = (req) => req.session["currentUser"];
  const isFaculty = (req) => currentUser(req)?.role === "FACULTY";
  const isStudent = (req) => Boolean(currentUser(req) && currentUser(req).role !== "FACULTY");
  const canAccessCourse = (req, courseId) => Boolean(currentUser(req) && db.enrollments.some((item) => item.user === currentUser(req)._id && item.course === courseId));

  const canShowCorrectAnswers = (quiz, studentId) => {
    if (quiz.showCorrectAnswers === "Never") return false;
    if (quiz.showCorrectAnswers === "Immediately") return true;
    const maxAttempts = quiz.multipleAttempts ? Number(quiz.allowedAttempts || 1) : 1;
    return dao.findAttemptsForStudent(quiz._id, studentId).length >= maxAttempts;
  };

  const attemptForStudent = (attempt, quiz, studentId) => {
    const show = canShowCorrectAnswers(quiz, studentId);
    if (show) return { ...attempt, showCorrectAnswers: true };
    return {
      ...attempt,
      showCorrectAnswers: false,
      answers: attempt.answers.map(({ correct, pointsEarned, ...answer }) => answer),
    };
  };

  const studentQuiz = (quiz) => ({
    ...quiz,
    requiresAccessCode: Boolean(quiz.accessCode),
    accessCode: "",
    questions: (quiz.questions || []).map((question) => {
      const { correctAnswer, acceptableAnswers, ...visibleQuestion } = question;
      if (quiz.shuffleAnswers && question.type === "MULTIPLE_CHOICE") {
        const choiceOrder = (question.choices || []).map((_, index) => index);
        for (let index = choiceOrder.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [choiceOrder[index], choiceOrder[swapIndex]] = [choiceOrder[swapIndex], choiceOrder[index]];
        }
        return { ...visibleQuestion, choices: choiceOrder.map((index) => question.choices[index]), choiceOrder };
      }
      return visibleQuestion;
    }),
  });

  const findQuizzesForCourse = (req, res) => {
    const user = currentUser(req);
    if (!user) return res.sendStatus(401);
    if (!canAccessCourse(req, req.params.courseId)) return res.sendStatus(403);
    const quizzes = dao.findQuizzesForCourse(req.params.courseId);
    res.json(isFaculty(req) ? quizzes : quizzes.filter((quiz) => quiz.published).map(studentQuiz));
  };

  const createQuiz = (req, res) => {
    if (!isFaculty(req)) return res.sendStatus(403);
    if (!canAccessCourse(req, req.params.courseId)) return res.sendStatus(403);
    res.status(201).json(dao.createQuiz(req.params.courseId));
  };

  const findQuiz = (req, res) => {
    const user = currentUser(req);
    if (!user) return res.sendStatus(401);
    const quiz = dao.findQuizById(req.params.quizId);
    if (!quiz) return res.sendStatus(404);
    if (!canAccessCourse(req, quiz.course)) return res.sendStatus(403);
    if (isStudent(req) && !quiz.published) return res.sendStatus(404);
    res.json(isFaculty(req) ? quiz : studentQuiz(quiz));
  };

  const updateQuiz = (req, res) => {
    if (!isFaculty(req)) return res.sendStatus(403);
    const existing = dao.findQuizById(req.params.quizId);
    if (!existing) return res.sendStatus(404);
    if (!canAccessCourse(req, existing.course)) return res.sendStatus(403);
    const updated = dao.updateQuiz(req.params.quizId, req.body);
    if (!updated) return res.sendStatus(404);
    res.json(updated);
  };

  const deleteQuiz = (req, res) => {
    if (!isFaculty(req)) return res.sendStatus(403);
    const existing = dao.findQuizById(req.params.quizId);
    if (!existing) return res.sendStatus(404);
    if (!canAccessCourse(req, existing.course)) return res.sendStatus(403);
    dao.deleteQuiz(req.params.quizId);
    res.sendStatus(200);
  };

  const publishQuiz = (req, res) => {
    if (!isFaculty(req)) return res.sendStatus(403);
    const quiz = dao.findQuizById(req.params.quizId);
    if (!quiz) return res.sendStatus(404);
    if (!canAccessCourse(req, quiz.course)) return res.sendStatus(403);
    const updated = dao.updateQuiz(quiz._id, { published: !quiz.published });
    res.json(updated);
  };

  const findAttempts = (req, res) => {
    const user = currentUser(req);
    if (!user) return res.sendStatus(401);
    if (!isStudent(req)) return res.sendStatus(403);
    const quiz = dao.findQuizById(req.params.quizId);
    if (!quiz || !canAccessCourse(req, quiz.course)) return res.sendStatus(404);
    const savedAttempts = dao.findAttemptsForStudent(req.params.quizId, user._id);
    res.json({
      attemptsUsed: savedAttempts.length,
      lastAttempt: savedAttempts[0] ? attemptForStudent(savedAttempts[0], quiz, user._id) : null,
    });
  };

  const submitAttempt = (req, res) => {
    const user = currentUser(req);
    if (!user) return res.sendStatus(401);
    if (!isStudent(req)) return res.sendStatus(403);
    const quiz = dao.findQuizById(req.params.quizId);
    if (!quiz || !quiz.published || !canAccessCourse(req, quiz.course)) return res.sendStatus(404);
    const now = new Date();
    if (quiz.availableDate && now < new Date(quiz.availableDate)) {
      return res.status(400).json({ message: "This quiz is not available yet" });
    }
    if (quiz.untilDate && now > new Date(quiz.untilDate)) {
      return res.status(400).json({ message: "This quiz is closed" });
    }
    if (quiz.accessCode && quiz.accessCode !== req.body.accessCode) {
      return res.status(403).json({ message: "Incorrect access code" });
    }
    const result = dao.submitAttempt(quiz, user._id, req.body.answers || []);
    if ("error" in result) return res.status(400).json({ message: result.error });
    res.status(201).json(attemptForStudent(result, quiz, user._id));
  };

  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", createQuiz);
  app.get("/api/quizzes/:quizId", findQuiz);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
  app.put("/api/quizzes/:quizId/publish", publishQuiz);
  app.get("/api/quizzes/:quizId/attempts", findAttempts);
  app.post("/api/quizzes/:quizId/attempts", submitAttempt);
}
