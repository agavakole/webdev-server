import { v4 as uuidv4 } from "uuid";
import CourseModel from "./model";

export default function CoursesDao() {
  const findAllCourses = () =>
    CourseModel.find().lean();

  const createCourse = async (course) => {
    const newCourse = new CourseModel({ ...course, _id: uuidv4() });
    await newCourse.save();
    return newCourse.toObject();
  };

  const deleteCourse = (courseId) =>
    CourseModel.deleteOne({ _id: courseId });

  const updateCourse = async (courseId, courseUpdates) => {
    const { _id, ...updates } = courseUpdates;
    await CourseModel.updateOne(
      { _id: courseId },
      { $set: updates }
    );
    return CourseModel.findById(courseId).lean();
  };

  return {
    findAllCourses,
    createCourse,
    deleteCourse,
    updateCourse,
  };
}
