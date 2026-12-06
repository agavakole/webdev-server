import ModulesDao from "./dao";

export default function ModuleRoutes(app, db) {
  const dao = ModulesDao(db);

  const findModulesForCourse = async (req, res) => {
    const { courseId } = req.params;

    try {
      res.json(await dao.findModulesForCourse(courseId));
    } catch (error) {
      res.status(500).json({ message: "Unable to find modules" });
    }
  };

  const createModuleForCourse = async (req, res) => {
    const { courseId } = req.params;
    const module = { ...req.body, course: courseId };

    try {
      const newModule = await dao.createModule(module);
      res.json(newModule);
    } catch (error) {
      res.status(500).json({ message: "Unable to create module" });
    }
  };

  const deleteModule = async (req, res) => {
    const { moduleId } = req.params;

    try {
      await dao.deleteModule(moduleId);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to delete module" });
    }
  };

  const updateModule = async (req, res) => {
    const { moduleId } = req.params;

    try {
      const updatedModule = await dao.updateModule(moduleId, req.body);

      if (!updatedModule) {
        res.sendStatus(404);
        return;
      }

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
