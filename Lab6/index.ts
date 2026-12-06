import mongoose from "mongoose";
import TodosRoutes from "./Todos/routes";

export default function Lab6(app) {
  app.get("/lab6/status", (req, res) => {
    res.json({
      mongo: mongoose.connection.readyState === 1,
    });
  });

  TodosRoutes(app);
}
