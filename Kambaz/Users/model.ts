import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    _id: { type: String },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    email: { type: String, default: "" },
    role: { type: String, default: "STUDENT" },
    loginId: { type: String, default: "" },
    section: { type: String, default: "" },
    lastActivity: { type: String, default: "" },
    totalActivity: { type: String, default: "" }
  },
  { collection: "users" }
);

const UserModel =
  mongoose.models.UserModel || mongoose.model("UserModel", userSchema);

export default UserModel;
