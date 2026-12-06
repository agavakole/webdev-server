import { v4 as uuidv4 } from "uuid";
import UserModel from "./model";
import EnrollmentModel from "../Enrollments/model";

export default function UsersDao() {
  const findUserByCredentials = (username, password) =>
    UserModel.findOne({ username, password }).sort({ role: 1 }).lean();

  const findUserByUsername = (username) =>
    UserModel.findOne({ username }).lean();

  const findUsers = (role, name) => {
    const filter: any = {};

    if (role) {
      filter.role = role;
    }

    if (name) {
      filter.$or = [
        { firstName: { $regex: name, $options: "i" } },
        { lastName: { $regex: name, $options: "i" } },
      ];
    }

    return UserModel.find(filter).select("-password").lean();
  };

  const createUser = async (user) => {
    const newUser = new UserModel({
      _id: uuidv4(),
      username: user.username,
      password: user.password,
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      role: user.role || "STUDENT",
      loginId: user.loginId || user.username,
      section: user.section || "",
      lastActivity: user.lastActivity || "",
      totalActivity: user.totalActivity || "",
    });

    await newUser.save();
    return newUser.toObject();
  };

  const findUserById = (userId) =>
    UserModel.findById(userId).lean();

  const findUsersForCourse = async (courseId) => {
    const enrollments = await EnrollmentModel.find({ course: courseId })
      .populate({ path: "user", select: "-password" })
      .lean();
    return enrollments.map((enrollment) => enrollment.user).filter(Boolean);
  };

  const deleteUser = async (userId) => {
    await EnrollmentModel.deleteMany({ user: userId });
    await UserModel.deleteOne({ _id: userId });
  };

  const updateUser = async (userId, user) => {
    const { _id, ...updates } = user;
    await UserModel.updateOne(
      { _id: userId },
      { $set: updates }
    );
    return UserModel.findById(userId).lean();
  };

  return {
    findUserByCredentials,
    findUserByUsername,
    findUsers,
    createUser,
    findUserById,
    findUsersForCourse,
    deleteUser,
    updateUser,
  };
}
