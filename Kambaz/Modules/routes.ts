import ModulesDao from "./dao";

export default function ModuleRoutes(app, db) {
  const dao = ModulesDao(db);
  const faculty = (req) => req.session["currentUser"]?.role === "FACULTY";
  const signedIn = (req) => Boolean(req.session["currentUser"]);

  const findModulesForCourse = (req, res) => res.json(dao.findModulesForCourse(req.params.courseId));

  const createModuleForCourse = (req, res) => {
    if (!signedIn(req)) return res.sendStatus(401);
    if (!faculty(req)) return res.sendStatus(403);
    const module = { ...req.body, course: req.params.courseId };
    res.status(201).json(dao.createModule(module));
  };

  const deleteModule = (req, res) => {
    if (!signedIn(req)) return res.sendStatus(401);
    if (!faculty(req)) return res.sendStatus(403);
    dao.deleteModule(req.params.moduleId);
    res.sendStatus(200);
  };

  const updateModule = (req, res) => {
    if (!signedIn(req)) return res.sendStatus(401);
    if (!faculty(req)) return res.sendStatus(403);
    const updatedModule = dao.updateModule(req.params.moduleId, req.body);
    if (!updatedModule) return res.sendStatus(404);
    res.json(updatedModule);
  };

  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  app.post("/api/courses/:courseId/modules", createModuleForCourse);
  app.delete("/api/modules/:moduleId", deleteModule);
  app.put("/api/modules/:moduleId", updateModule);
}
