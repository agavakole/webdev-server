import { v4 as uuidv4 } from "uuid";
import TodoModel from "./model";

export default function TodosDao() {
  const findAllTodos = () =>
    TodoModel.find().lean();

  const findCompletedTodos = () =>
    TodoModel.find({ completed: true }).lean();

  const createTodo = async (todo) => {
    const newTodo = new TodoModel({
      ...todo,
      _id: todo._id || uuidv4(),
      completed: todo.completed ?? false,
    });
    await newTodo.save();
    return newTodo.toObject();
  };

  const updateTodo = async (todoId, todo) => {
    const { _id, ...updates } = todo;
    await TodoModel.updateOne({ _id: todoId }, { $set: updates });
    return TodoModel.findById(todoId).lean();
  };

  const deleteTodo = (todoId) =>
    TodoModel.deleteOne({ _id: todoId });

  return {
    findAllTodos,
    findCompletedTodos,
    createTodo,
    updateTodo,
    deleteTodo,
  };
}