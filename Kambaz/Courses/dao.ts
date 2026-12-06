import { v4 as uuidv4 } from "uuid";
import CourseModel from "./model";

export default function CoursesDao(db) {
  const findAllCourses = () =>
    CourseModel.find().lean();

  const findCoursesForEnrolledUser = async (userId) => {
    const enrolledCourseIds = db.enrollments
      .filter((enrollment) => enrollment.user === userId)
      .map((enrollment) => enrollment.course);

    return CourseModel.find({ _id: { $in: enrolledCourseIds } }).lean();
  };

  const createCourse = async (course) => {
    const newCourse = new CourseModel({ ...course, _id: uuidv4() });
    await newCourse.save();
    return newCourse.toObject();
  };

  const deleteCourse = async (courseId) => {
    await CourseModel.deleteOne({ _id: courseId });
    db.enrollments = db.enrollments.filter(
      (enrollment) => enrollment.course !== courseId
    );
  };

  const updateCourse = async (courseId, courseUpdates) => {
    await CourseModel.updateOne(
      { _id: courseId },
      { $set: courseUpdates }
    );
    return CourseModel.findById(courseId).lean();
  };

  return {
    findAllCourses,
    findCoursesForEnrolledUser,
    createCourse,
    deleteCourse,
    updateCourse,
  };
}
