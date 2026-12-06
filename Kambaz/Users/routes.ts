import UsersDao from "./dao";

export default function UserRoutes(app, db) {
  const dao = UsersDao(db);

  const signup = async (req, res) => {
    try {
      const existingUser = await dao.findUserByUsername(req.body.username);

      if (existingUser) {
        res.status(400).json({ message: "Username already in use" });
        return;
      }

      const currentUser = await dao.createUser(req.body);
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

    if (!currentUser || currentUser._id !== userId) {
      res.sendStatus(401);
      return;
    }

    try {
      const updatedUser = await dao.updateUser(userId, req.body);

      if (!updatedUser) {
        res.sendStatus(404);
        return;
      }

      req.session["currentUser"] = updatedUser;
      res.json(updatedUser);
    } catch (error) {
      res.status(500).json({ message: "Unable to update user" });
    }
  };

  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
  app.put("/api/users/:userId", updateUser);
}
