import { v4 as uuidv4 } from "uuid";
import ModuleModel from "./model";

export default function ModulesDao(db) {
  const findModulesForCourse = (courseId) =>
    ModuleModel.find({ course: courseId }).lean();

  const createModule = async (module) => {
    const newModule = new ModuleModel({ ...module, _id: uuidv4() });
    await newModule.save();
    return newModule.toObject();
  };

  const deleteModule = (moduleId) =>
    ModuleModel.deleteOne({ _id: moduleId });

  const updateModule = async (moduleId, moduleUpdates) => {
    await ModuleModel.updateOne(
      { _id: moduleId },
      { $set: moduleUpdates }
    );
    return ModuleModel.findById(moduleId).lean();
  };

  return {
    findModulesForCourse,
    createModule,
    deleteModule,
    updateModule,
  };
}
