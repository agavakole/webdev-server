import { v4 as uuidv4 } from "uuid";
import TodoModel from "./model";

export default function TodosDao() {
  const withId = (todo) => (todo ? { ...todo, id: todo._id } : todo);

  const findAllTodos = () =>
    TodoModel.find().lean().then((list) => list.map(withId));

  const findCompletedTodos = () =>
    TodoModel.find({ completed: true }).lean().then((list) => list.map(withId));

  const findTodoById = async (todoId) =>
    withId(await TodoModel.findById(todoId).lean());

  const createTodo = async (todo) => {
    const newTodo = new TodoModel({
      ...todo,
      _id: todo._id || uuidv4(),
      completed: todo.completed ?? false,
    });
    await newTodo.save();
    return withId(newTodo.toObject());
  };

  const updateTodo = async (todoId, todo) => {
    const { _id, id, ...updates } = todo;
    await TodoModel.updateOne({ _id: todoId }, { $set: updates });
    return withId(await TodoModel.findById(todoId).lean());
  };

  const deleteTodo = (todoId) =>
    TodoModel.deleteOne({ _id: todoId });

  return {
    findAllTodos,
    findCompletedTodos,
    findTodoById,
    createTodo,
    updateTodo,
    deleteTodo,
  };
}
