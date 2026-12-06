import UsersDao from "./dao";

export default function UserRoutes(app) {
  const dao = UsersDao();

  const canManageUsers = (req) => {
    const currentUser = req.session["currentUser"];
    return currentUser && currentUser.role === "ADMIN";
  };

  const findUsers = async (req, res) => {
    if (!canManageUsers(req)) {
      res.sendStatus(403);
      return;
    }

    try {
      const { role, name } = req.query;
      res.json(await dao.findUsers(role, name));
    } catch (error) {
      res.status(500).json({ message: "Unable to find users" });
    }
  };

  const findUserById = async (req, res) => {
    if (!canManageUsers(req)) {
      res.sendStatus(403);
      return;
    }

    try {
      const user = await dao.findUserById(req.params.userId);

      if (!user) {
        res.sendStatus(404);
        return;
      }

      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Unable to find user" });
    }
  };

  const createUser = async (req, res) => {
    if (!canManageUsers(req)) {
      res.sendStatus(403);
      return;
    }

    try {
      const existingUser = await dao.findUserByUsername(req.body.username);

      if (existingUser) {
        res.status(400).json({ message: "Username already in use" });
        return;
      }

      const user = await dao.createUser(req.body);
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Unable to create user" });
    }
  };

  const signup = async (req, res) => {
    try {
      const existingUser = await dao.findUserByUsername(req.body.username);

      if (existingUser) {
        res.status(400).json({ message: "Username already in use" });
        return;
      }

      const currentUser = await dao.createUser({ ...req.body, role: "STUDENT" });
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } catch (error) {
      res.status(500).json({ message: "Unable to create user" });
    }
  };

  const signin = async (req, res) => {
    try {
      const { username, password } = req.body;
      const currentUser = await dao.findUserByCredentials(username, password);

      if (currentUser) {
        req.session["currentUser"] = currentUser;
        res.json(currentUser);
      } else {
        res.status(401).json({ message: "Unable to login. Try again later." });
      }
    } catch (error) {
      res.status(500).json({ message: "Unable to login" });
    }
  };

  const signout = (req, res) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };

  const profile = (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    res.json(currentUser);
  };

  const updateUser = async (req, res) => {
    const { userId } = req.params;
    const currentUser = req.session["currentUser"];
    const isAdmin = canManageUsers(req);

    if (!currentUser || (currentUser._id !== userId && !isAdmin)) {
      res.sendStatus(401);
      return;
    }

    try {
      const updates = { ...req.body };

      if (!isAdmin) {
        delete updates.role;
        delete updates._id;
      }

      const updatedUser = await dao.updateUser(userId, updates);

      if (!updatedUser) {
        res.sendStatus(404);
        return;
      }

      if (currentUser._id === userId) {
        req.session["currentUser"] = updatedUser;
      }

      const { password, ...safeUser } = updatedUser;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Unable to update user" });
    }
  };

  const deleteUser = async (req, res) => {
    if (!canManageUsers(req)) {
      res.sendStatus(403);
      return;
    }

    try {
      await dao.deleteUser(req.params.userId);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to delete user" });
    }
  };

  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
  app.get("/api/users", findUsers);
  app.post("/api/users", createUser);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
}
