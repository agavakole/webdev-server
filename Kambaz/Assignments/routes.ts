import AssignmentsDao from "./dao";

export default function AssignmentRoutes(app) {
  const dao = AssignmentsDao();

  const findAssignmentsForCourse = async (req, res) => {
    try {
      res.json(await dao.findAssignmentsForCourse(req.params.courseId));
    } catch (error) {
      res.status(500).json({ message: "Unable to find assignments" });
    }
  };

  const createAssignmentForCourse = async (req, res) => {
    try {
      const created = await dao.createAssignment({
        ...req.body,
        course: req.params.courseId,
      });
      res.json(created);
    } catch (error) {
      res.status(500).json({ message: "Unable to create assignment" });
    }
  };

  const updateAssignment = async (req, res) => {
    try {
      const updated = await dao.updateAssignment(req.params.assignmentId, req.body);

      if (!updated) {
        res.sendStatus(404);
        return;
      }

      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Unable to update assignment" });
    }
  };

  const deleteAssignment = async (req, res) => {
    try {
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
