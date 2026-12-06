import mongoose from "mongoose";
import courses from "./courses.json";
import modules from "./modules.json";
import assignments from "./assignments.json";
import users from "./users.json";
import enrollments from "./enrollments.json";

export const db = { courses, modules, assignments, users, enrollments };

const connectToDatabase = async () => {
  const connectionString = process.env.DATABASE_CONNECTION_STRING;

  if (!connectionString) {
    throw new Error("DATABASE_CONNECTION_STRING is not set");
  }

  await mongoose.connect(connectionString);
  console.log("Connected to MongoDB");
};

export default connectToDatabase;
