import QuizzesDao from "./dao";
import EnrollmentModel from "../Enrollments/model";

export default function QuizRoutes(app) {
  const dao = QuizzesDao();

  const currentUser = (req) => req.session["currentUser"];
  const isFaculty = (req) => currentUser(req)?.role === "FACULTY";
  const isStudent = (req) => currentUser(req)?.role === "STUDENT";

  const canAccessCourse = async (req, courseId) => {
    const user = currentUser(req);
    if (!user) return false;
    const enrollment = await EnrollmentModel.exists({
      user: user._id,
      course: courseId,
    });
    return Boolean(enrollment);
  };

  const canShowCorrectAnswers = async (quiz, studentId) => {
    if (quiz.showCorrectAnswers === "Never") return false;
    if (quiz.showCorrectAnswers === "Immediately") return true;
    const maxAttempts = quiz.multipleAttempts ? Number(quiz.allowedAttempts || 1) : 1;
    const attempts = await dao.findAttemptsForStudent(quiz._id, studentId);
    return attempts.length >= maxAttempts;
  };

  const attemptForStudent = async (attempt, quiz, studentId) => {
    const show = await canShowCorrectAnswers(quiz, studentId);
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
        return {
          ...visibleQuestion,
          choices: choiceOrder.map((index) => question.choices[index]),
          choiceOrder,
        };
      }
      return visibleQuestion;
    }),
  });

  const findQuizzesForCourse = async (req, res) => {
    try {
      const user = currentUser(req);
      if (!user) return res.sendStatus(401);
      if (!isFaculty(req) && !isStudent(req)) return res.sendStatus(403);
      if (!(await canAccessCourse(req, req.params.courseId))) return res.sendStatus(403);
      const quizzes = await dao.findQuizzesForCourse(req.params.courseId);
      res.json(isFaculty(req) ? quizzes : quizzes.filter((quiz) => quiz.published).map(studentQuiz));
    } catch (error) {
      res.status(500).json({ message: "Unable to find quizzes" });
    }
  };

  const createQuiz = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      if (!(await canAccessCourse(req, req.params.courseId))) return res.sendStatus(403);
      res.status(201).json(await dao.createQuiz(req.params.courseId));
    } catch (error) {
      res.status(500).json({ message: "Unable to create quiz" });
    }
  };

  const findQuiz = async (req, res) => {
    try {
      const user = currentUser(req);
      if (!user) return res.sendStatus(401);
      if (!isFaculty(req) && !isStudent(req)) return res.sendStatus(403);
      const quiz = await dao.findQuizById(req.params.quizId);
      if (!quiz) return res.sendStatus(404);
      if (!(await canAccessCourse(req, quiz.course))) return res.sendStatus(403);
      if (isStudent(req) && !quiz.published) return res.sendStatus(404);
      res.json(isFaculty(req) ? quiz : studentQuiz(quiz));
    } catch (error) {
      res.status(500).json({ message: "Unable to find quiz" });
    }
  };

  const updateQuiz = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      const existing = await dao.findQuizById(req.params.quizId);
      if (!existing) return res.sendStatus(404);
      if (!(await canAccessCourse(req, existing.course))) return res.sendStatus(403);
      const updated = await dao.updateQuiz(req.params.quizId, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Unable to update quiz" });
    }
  };

  const deleteQuiz = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      const existing = await dao.findQuizById(req.params.quizId);
      if (!existing) return res.sendStatus(404);
      if (!(await canAccessCourse(req, existing.course))) return res.sendStatus(403);
      await dao.deleteQuiz(req.params.quizId);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to delete quiz" });
    }
  };

  const publishQuiz = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      const quiz = await dao.findQuizById(req.params.quizId);
      if (!quiz) return res.sendStatus(404);
      if (!(await canAccessCourse(req, quiz.course))) return res.sendStatus(403);
      res.json(await dao.updateQuiz(quiz._id, { published: !quiz.published }));
    } catch (error) {
      res.status(500).json({ message: "Unable to publish quiz" });
    }
  };

  const findAttempts = async (req, res) => {
    try {
      const user = currentUser(req);
      if (!user) return res.sendStatus(401);
      if (!isStudent(req)) return res.sendStatus(403);
      const quiz = await dao.findQuizById(req.params.quizId);
      if (!quiz || !(await canAccessCourse(req, quiz.course))) return res.sendStatus(404);
      const savedAttempts = await dao.findAttemptsForStudent(req.params.quizId, user._id);
      res.json({
        attemptsUsed: savedAttempts.length,
        lastAttempt: savedAttempts[0]
          ? await attemptForStudent(savedAttempts[0], quiz, user._id)
          : null,
      });
    } catch (error) {
      res.status(500).json({ message: "Unable to find quiz attempts" });
    }
  };

  const submitAttempt = async (req, res) => {
    try {
      const user = currentUser(req);
      if (!user) return res.sendStatus(401);
      if (!isStudent(req)) return res.sendStatus(403);
      const quiz = await dao.findQuizById(req.params.quizId);
      if (!quiz || !quiz.published || !(await canAccessCourse(req, quiz.course))) {
        return res.sendStatus(404);
      }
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
      const result = await dao.submitAttempt(quiz, user._id, req.body.answers || []);
      if ("error" in result) return res.status(400).json({ message: result.error });
      res.status(201).json(await attemptForStudent(result, quiz, user._id));
    } catch (error) {
      res.status(500).json({ message: "Unable to submit quiz attempt" });
    }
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
