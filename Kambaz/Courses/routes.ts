import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import EnrollmentModel from "../Enrollments/model";

export default function CourseRoutes(app) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const currentUser = (req) => req.session["currentUser"];
  const isFaculty = (req) => currentUser(req)?.role === "FACULTY";

  const canAccessCourse = async (req, courseId) => {
    const user = currentUser(req);
    if (!user) return false;
    return Boolean(await EnrollmentModel.exists({ user: user._id, course: courseId }));
  };

  const findAllCourses = async (req, res) => {
    try {
      res.json(await dao.findAllCourses());
    } catch (error) {
      res.status(500).json({ message: "Unable to find courses" });
    }
  };

  const findCoursesForEnrolledUser = async (req, res) => {
    const user = currentUser(req);
    if (!user) return res.sendStatus(401);
    if (req.params.userId !== "current" && req.params.userId !== user._id) {
      return res.sendStatus(403);
    }
    try {
      const enrollments = await enrollmentsDao.findCoursesForUser(user._id);
      res.json(enrollments.map((enrollment) => enrollment.course).filter(Boolean));
    } catch (error) {
      res.status(500).json({ message: "Unable to find enrolled courses" });
    }
  };

  const createCourse = async (req, res) => {
    if (!currentUser(req)) return res.sendStatus(401);
    if (!isFaculty(req)) return res.sendStatus(403);
    try {
      const newCourse = await dao.createCourse(req.body);
      await enrollmentsDao.enrollUserInCourse(currentUser(req)._id, newCourse._id);
      res.status(201).json(newCourse);
    } catch (error) {
      res.status(500).json({ message: "Unable to create course" });
    }
  };

  const deleteCourse = async (req, res) => {
    if (!currentUser(req)) return res.sendStatus(401);
    if (!isFaculty(req)) return res.sendStatus(403);
    try {
      if (!(await canAccessCourse(req, req.params.courseId))) return res.sendStatus(403);
      await enrollmentsDao.unenrollAllUsersFromCourse(req.params.courseId);
      await dao.deleteCourse(req.params.courseId);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to delete course" });
    }
  };

  const updateCourse = async (req, res) => {
    if (!currentUser(req)) return res.sendStatus(401);
    if (!isFaculty(req)) return res.sendStatus(403);
    try {
      if (!(await canAccessCourse(req, req.params.courseId))) return res.sendStatus(403);
      const updatedCourse = await dao.updateCourse(req.params.courseId, req.body);
      if (!updatedCourse) return res.sendStatus(404);
      res.json(updatedCourse);
    } catch (error) {
      res.status(500).json({ message: "Unable to update course" });
    }
  };

  app.get("/api/courses", findAllCourses);
  app.post("/api/courses", createCourse);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", createCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
}
