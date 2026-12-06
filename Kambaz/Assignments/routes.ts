import AssignmentsDao from "./dao";
import EnrollmentModel from "../Enrollments/model";

export default function AssignmentRoutes(app) {
  const dao = AssignmentsDao();

  const currentUser = (req) => req.session["currentUser"];
  const isFaculty = (req) => currentUser(req)?.role === "FACULTY";

  const canAccessCourse = async (req, courseId) => {
    const user = currentUser(req);
    if (!user) return false;
    return Boolean(await EnrollmentModel.exists({ user: user._id, course: courseId }));
  };

  const findAssignmentsForCourse = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!(await canAccessCourse(req, req.params.courseId))) return res.sendStatus(403);
      res.json(await dao.findAssignmentsForCourse(req.params.courseId));
    } catch (error) {
      res.status(500).json({ message: "Unable to find assignments" });
    }
  };

  const createAssignmentForCourse = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      if (!(await canAccessCourse(req, req.params.courseId))) return res.sendStatus(403);
      const created = await dao.createAssignment({
        ...req.body,
        course: req.params.courseId,
      });
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ message: "Unable to create assignment" });
    }
  };

  const updateAssignment = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      const existing = await dao.findAssignmentById(req.params.assignmentId);
      if (!existing) return res.sendStatus(404);
      if (!(await canAccessCourse(req, existing.course))) return res.sendStatus(403);
      const updated = await dao.updateAssignment(req.params.assignmentId, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Unable to update assignment" });
    }
  };

  const deleteAssignment = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      const existing = await dao.findAssignmentById(req.params.assignmentId);
      if (!existing) return res.sendStatus(404);
      if (!(await canAccessCourse(req, existing.course))) return res.sendStatus(403);
      await dao.deleteAssignment(req.params.assignmentId);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to delete assignment" });
    }
  };

  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.put("/api/assignments/:assignmentId", updateAssignment);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
}
