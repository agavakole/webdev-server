import EnrollmentsDao from "./dao";
import CourseModel from "../Courses/model";

export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();

  const currentUser = (req) => req.session["currentUser"];
  const isStudent = (req) => currentUser(req)?.role === "STUDENT";

  const enroll = async (req, res) => {
    const user = currentUser(req);
    if (!user) return res.sendStatus(401);
    if (!isStudent(req) || (req.params.uid !== "current" && user._id !== req.params.uid)) return res.sendStatus(403);
    try {
      const course = await CourseModel.findById(req.params.cid).lean();
      if (!course) return res.sendStatus(404);
      await dao.enrollUserInCourse(user._id, req.params.cid);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to enroll user" });
    }
  };

  const unenroll = async (req, res) => {
    const user = currentUser(req);
    if (!user) return res.sendStatus(401);
    if (!isStudent(req) || (req.params.uid !== "current" && user._id !== req.params.uid)) return res.sendStatus(403);
    try {
      await dao.unenrollUserFromCourse(user._id, req.params.cid);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to unenroll user" });
    }
  };

  app.post("/api/users/:uid/courses/:cid", enroll);
  app.delete("/api/users/:uid/courses/:cid", unenroll);
}
