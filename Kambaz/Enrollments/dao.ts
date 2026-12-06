import { v4 as uuidv4 } from "uuid";
import EnrollmentModel from "./model";

export default function EnrollmentsDao(db) {
  const findCoursesForUser = (userId) =>
    EnrollmentModel.find({ user: userId }).populate("course").lean();

  const findUsersForCourse = (courseId) =>
    EnrollmentModel.find({ course: courseId }).populate("user").lean();

  const unenrollAllUsersFromCourse = (courseId) =>
    EnrollmentModel.deleteMany({ course: courseId });

  const enrollUserInCourse = async (userId, courseId) => {
    const existing = await EnrollmentModel.findOne({
      user: userId,
      course: courseId
    });

    if (!existing) {
      const enrollment = new EnrollmentModel({
        _id: uuidv4(),
        user: userId,
        course: courseId
      });
      await enrollment.save();
    }
  };

  const unenrollUserFromCourse = (userId, courseId) =>
    EnrollmentModel.deleteOne({ user: userId, course: courseId });

  return {
    findCoursesForUser,
    findUsersForCourse,
    unenrollAllUsersFromCourse,
    enrollUserInCourse,
    unenrollUserFromCourse,
  };
}
