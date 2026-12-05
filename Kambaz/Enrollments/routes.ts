import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app, db) {
  const dao = EnrollmentsDao(db);

  const enroll = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) return res.sendStatus(401);
    if (currentUser.role !== "STUDENT") return res.sendStatus(403);
    const { cid } = req.params;
    if (!db.courses.some((course) => course._id === cid)) return res.sendStatus(404);
    dao.enrollUserInCourse(currentUser._id, cid);
    res.sendStatus(200);
  };

  const unenroll = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) return res.sendStatus(401);
    if (currentUser.role !== "STUDENT") return res.sendStatus(403);
    dao.unenrollUserFromCourse(currentUser._id, req.params.cid);
    res.sendStatus(200);
  };

  app.post("/api/users/current/courses/:cid", enroll);
  app.delete("/api/users/current/courses/:cid", unenroll);
}
