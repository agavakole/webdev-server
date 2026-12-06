import { v4 as uuidv4 } from "uuid";
import AssignmentModel from "./model";

export default function AssignmentsDao() {
  const findAssignmentsForCourse = (courseId) =>
    AssignmentModel.find({ course: courseId }).lean();

  const findAssignmentById = (assignmentId) =>
    AssignmentModel.findById(assignmentId).lean();

  const createAssignment = async (assignment) => {
    const created = new AssignmentModel({ ...assignment, _id: uuidv4() });
    await created.save();
    return created.toObject();
  };

  const updateAssignment = async (assignmentId, updates) => {
    const { _id, course, ...assignmentUpdates } = updates;
    await AssignmentModel.updateOne(
      { _id: assignmentId },
      { $set: assignmentUpdates }
    );
    return AssignmentModel.findById(assignmentId).lean();
  };

  const deleteAssignment = (assignmentId) =>
    AssignmentModel.deleteOne({ _id: assignmentId });

  return {
    findAssignmentsForCourse,
    findAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  };
}
