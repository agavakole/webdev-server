import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();

  const enroll = async (req, res) => {
    const { uid, cid } = req.params;
    const currentUser = req.session["currentUser"];

    if (!currentUser || (currentUser._id !== uid && currentUser.role !== "ADMIN")) {
      res.sendStatus(401);
      return;
    }

    try {
      await dao.enrollUserInCourse(uid, cid);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to enroll user" });
    }
  };

  const unenroll = async (req, res) => {
    const { uid, cid } = req.params;
    const currentUser = req.session["currentUser"];

    if (!currentUser || (currentUser._id !== uid && currentUser.role !== "ADMIN")) {
      res.sendStatus(401);
      return;
    }

    try {
      await dao.unenrollUserFromCourse(uid, cid);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to unenroll user" });
    }
  };

  app.post("/api/users/:uid/courses/:cid", enroll);
  app.delete("/api/users/:uid/courses/:cid", unenroll);
}
