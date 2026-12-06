import ModulesDao from "./dao";
import EnrollmentModel from "../Enrollments/model";

export default function ModuleRoutes(app) {
  const dao = ModulesDao();

  const currentUser = (req) => req.session["currentUser"];
  const isFaculty = (req) => currentUser(req)?.role === "FACULTY";

  const canAccessCourse = async (req, courseId) => {
    const user = currentUser(req);
    if (!user) return false;
    return Boolean(await EnrollmentModel.exists({ user: user._id, course: courseId }));
  };

  const findModulesForCourse = async (req, res) => {
    const { courseId } = req.params;
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!(await canAccessCourse(req, courseId))) return res.sendStatus(403);
      res.json(await dao.findModulesForCourse(courseId));
    } catch (error) {
      res.status(500).json({ message: "Unable to find modules" });
    }
  };

  const createModuleForCourse = async (req, res) => {
    const { courseId } = req.params;
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      if (!(await canAccessCourse(req, courseId))) return res.sendStatus(403);
      const newModule = await dao.createModule({ ...req.body, course: courseId });
      res.status(201).json(newModule);
    } catch (error) {
      res.status(500).json({ message: "Unable to create module" });
    }
  };

  const deleteModule = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      const existing = await dao.findModuleById(req.params.moduleId);
      if (!existing) return res.sendStatus(404);
      if (!(await canAccessCourse(req, existing.course))) return res.sendStatus(403);
      await dao.deleteModule(req.params.moduleId);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to delete module" });
    }
  };

  const updateModule = async (req, res) => {
    try {
      if (!currentUser(req)) return res.sendStatus(401);
      if (!isFaculty(req)) return res.sendStatus(403);
      const existing = await dao.findModuleById(req.params.moduleId);
      if (!existing) return res.sendStatus(404);
      if (!(await canAccessCourse(req, existing.course))) return res.sendStatus(403);
      const updatedModule = await dao.updateModule(req.params.moduleId, req.body);
      res.json(updatedModule);
    } catch (error) {
      res.status(500).json({ message: "Unable to update module" });
    }
  };

  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  app.post("/api/courses/:courseId/modules", createModuleForCourse);
  app.delete("/api/modules/:moduleId", deleteModule);
  app.put("/api/modules/:moduleId", updateModule);
}
