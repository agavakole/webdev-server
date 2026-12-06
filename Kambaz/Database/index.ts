import mongoose from "mongoose";

const connectToDatabase = async () => {
  const connectionString = process.env.DATABASE_CONNECTION_STRING;

  if (!connectionString) {
    throw new Error("DATABASE_CONNECTION_STRING is not set");
  }

  await mongoose.connect(connectionString);
  console.log("Connected to MongoDB");
};

export default connectToDatabase;
