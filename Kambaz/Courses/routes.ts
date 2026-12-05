import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function CourseRoutes(app, db) {
  const dao = CoursesDao(db);
  const enrollmentsDao = EnrollmentsDao(db);
  const user = (req) => req.session["currentUser"];
  const faculty = (req) => user(req)?.role === "FACULTY";

  const findAllCourses = (req, res) => res.json(dao.findAllCourses());

  const findCoursesForEnrolledUser = (req, res) => {
    let { userId } = req.params;
    if (userId === "current") {
      if (!user(req)) return res.sendStatus(401);
      userId = user(req)._id;
    }
    if (user(req)?._id !== userId) return res.sendStatus(403);
    res.json(dao.findCoursesForEnrolledUser(userId));
  };

  const createCourse = (req, res) => {
    if (!user(req)) return res.sendStatus(401);
    if (!faculty(req)) return res.sendStatus(403);
    const newCourse = dao.createCourse(req.body);
    enrollmentsDao.enrollUserInCourse(user(req)._id, newCourse._id);
    res.status(201).json(newCourse);
  };

  const deleteCourse = (req, res) => {
    if (!user(req)) return res.sendStatus(401);
    if (!faculty(req)) return res.sendStatus(403);
    dao.deleteCourse(req.params.courseId);
    res.sendStatus(200);
  };

  const updateCourse = (req, res) => {
    if (!user(req)) return res.sendStatus(401);
    if (!faculty(req)) return res.sendStatus(403);
    const updatedCourse = dao.updateCourse(req.params.courseId, req.body);
    if (!updatedCourse) return res.sendStatus(404);
    res.json(updatedCourse);
  };

  app.get("/api/courses", findAllCourses);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", createCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
}
