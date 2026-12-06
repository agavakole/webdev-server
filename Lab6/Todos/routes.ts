import TodosDao from "./dao";

export default function TodosRoutes(app) {
  const dao = TodosDao();

  app.get("/lab6/todos", async (req, res) => {
    try {
      if (req.query.completed === "true") {
        res.json(await dao.findCompletedTodos());
        return;
      }
      res.json(await dao.findAllTodos());
    } catch (error) {
      res.status(500).json({ message: "Unable to find todos" });
    }
  });

  app.get("/lab6/todos/completed", async (req, res) => {
    try {
      res.json(await dao.findCompletedTodos());
    } catch (error) {
      res.status(500).json({ message: "Unable to find completed todos" });
    }
  });

  app.get("/lab6/todos/:todoId", async (req, res) => {
    try {
      const todo = await dao.findTodoById(req.params.todoId);
      if (!todo) {
        res.sendStatus(404);
        return;
      }
      res.json(todo);
    } catch (error) {
      res.status(500).json({ message: "Unable to find todo" });
    }
  });

  app.post("/lab6/todos", async (req, res) => {
    try {
      res.json(await dao.createTodo(req.body));
    } catch (error) {
      res.status(500).json({ message: "Unable to create todo" });
    }
  });

  app.put("/lab6/todos/:todoId", async (req, res) => {
    try {
      const todo = await dao.updateTodo(req.params.todoId, req.body);
      if (!todo) {
        res.sendStatus(404);
        return;
      }
      res.json(todo);
    } catch (error) {
      res.status(500).json({ message: "Unable to update todo" });
    }
  });

  app.delete("/lab6/todos/:todoId", async (req, res) => {
    try {
      await dao.deleteTodo(req.params.todoId);
      res.sendStatus(200);
    } catch (error) {
      res.status(500).json({ message: "Unable to delete todo" });
    }
  });
}
