import UsersDao from "../Users/dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function PeopleRoutes(app) {
  const usersDao = UsersDao();
  const enrollmentsDao = EnrollmentsDao();

  const canManagePeople = (req) => {
    const currentUser = req.session["currentUser"];
    return currentUser && (currentUser.role === "FACULTY" || currentUser.role === "ADMIN");
  };

  const findPeopleForCourse = async (req, res) => {
    try {
      res.json(await usersDao.findUsersForCourse(req.params.courseId));
    } catch (error) {
      res.status(500).json({ message: "Unable to find people for this course" });
    }
  };

  const createPerson = async (req, res) => {
    if (!canManagePeople(req)) {
      res.sendStatus(403);
      return;
    }

    try {
      const user = await usersDao.createUser(req.body);
      await enrollmentsDao.enrollUserInCourse(user._id, req.params.courseId);
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Unable to create person" });
    }
  };

  const updatePerson = async (req, res) => {
    if (!canManagePeople(req)) {
      res.sendStatus(403);
      return;
    }

    try {
      const updatedUser = await usersDao.updateUser(req.params.userId, req.body);

      if (!updatedUser) {
        res.sendStatus(404);
        return;
      }

      const { password, ...safeUser } = updatedUser;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Unable to update person" });
    }
  };

  const deletePerson = async (req, res) => {
    if (!canManagePeople(req)) {
      res.sendStatus(403);
      return;
    }

    try {
      await usersDao.deleteUser(req.params.userId);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to delete person" });
    }
  };

  app.get("/api/courses/:courseId/users", findPeopleForCourse);
  app.post("/api/courses/:courseId/users", createPerson);
  app.put("/api/people/:userId", updatePerson);
  app.delete("/api/people/:userId", deletePerson);
}
