import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function CourseRoutes(app) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const findAllCourses = async (req, res) => {
    try {
      res.json(await dao.findAllCourses());
    } catch (error) {
      res.status(500).json({ message: "Unable to find courses" });
    }
  };

  const findCoursesForEnrolledUser = async (req, res) => {
    let { userId } = req.params;

    if (userId === "current") {
      const currentUser = req.session["currentUser"];

      if (!currentUser) {
        res.sendStatus(401);
        return;
      }

      userId = currentUser._id;
    }

    try {
      const enrollments = await enrollmentsDao.findCoursesForUser(userId);
      res.json(enrollments.map((enrollment) => enrollment.course).filter(Boolean));
    } catch (error) {
      res.status(500).json({ message: "Unable to find enrolled courses" });
    }
  };

  const createCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    try {
      const newCourse = await dao.createCourse(req.body);
      await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
      res.json(newCourse);
    } catch (error) {
      res.status(500).json({ message: "Unable to create course" });
    }
  };


  const createCourseForApi = async (req, res) => {
    try {
      const newCourse = await dao.createCourse(req.body);
      res.json(newCourse);
    } catch (error) {
      res.status(500).json({ message: "Unable to create course" });
    }
  };

  const deleteCourse = async (req, res) => {
    const { courseId } = req.params;

    try {
      await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
      await dao.deleteCourse(courseId);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to delete course" });
    }
  };

  const updateCourse = async (req, res) => {
    const { courseId } = req.params;

    try {
      const updatedCourse = await dao.updateCourse(courseId, req.body);

      if (!updatedCourse) {
        res.sendStatus(404);
        return;
      }

      res.json(updatedCourse);
    } catch (error) {
      res.status(500).json({ message: "Unable to update course" });
    }
  };

  app.get("/api/courses", findAllCourses);
  app.post("/api/courses", createCourseForApi);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", createCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
}
