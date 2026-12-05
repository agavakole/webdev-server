import AssignmentsDao from "./dao";

export default function AssignmentRoutes(app, db) {
  const dao = AssignmentsDao(db);
  const faculty = (req) => req.session["currentUser"]?.role === "FACULTY";
  const signedIn = (req) => Boolean(req.session["currentUser"]);

  const findAssignmentsForCourse = (req, res) => {
    if (!signedIn(req)) return res.sendStatus(401);
    res.json(dao.findAssignmentsForCourse(req.params.courseId));
  };

  const createAssignmentForCourse = (req, res) => {
    if (!signedIn(req)) return res.sendStatus(401);
    if (!faculty(req)) return res.sendStatus(403);
    const created = dao.createAssignment({ ...req.body, course: req.params.courseId });
    res.status(201).json(created);
  };

  const updateAssignment = (req, res) => {
    if (!signedIn(req)) return res.sendStatus(401);
    if (!faculty(req)) return res.sendStatus(403);
    const updated = dao.updateAssignment(req.params.assignmentId, req.body);
    if (!updated) return res.sendStatus(404);
    res.json(updated);
  };

  const deleteAssignment = (req, res) => {
    if (!signedIn(req)) return res.sendStatus(401);
    if (!faculty(req)) return res.sendStatus(403);
    dao.deleteAssignment(req.params.assignmentId);
    res.sendStatus(200);
  };

  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.put("/api/assignments/:assignmentId", updateAssignment);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
}
