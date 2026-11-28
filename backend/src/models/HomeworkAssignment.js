import mongoose from 'mongoose';

const homeworkAssignmentSchema = new mongoose.Schema({
  homework: { type: mongoose.Schema.Types.ObjectId, ref: 'Homework', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  assignedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['assigned'], default: 'assigned' }
}, { timestamps: true, collection: 'homeworkassignments' });

homeworkAssignmentSchema.index({ homework: 1, student: 1 }, { unique: true });
homeworkAssignmentSchema.index({ teacher: 1, assignedAt: -1 });
homeworkAssignmentSchema.index({ student: 1, assignedAt: -1 });
export const HomeworkAssignment = mongoose.model('HomeworkAssignment', homeworkAssignmentSchema);
