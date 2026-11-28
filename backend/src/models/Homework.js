import mongoose from 'mongoose';

const homeworkSchema = new mongoose.Schema({
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
  subject: { type: String, trim: true, maxlength: 100, default: '' },
  dueDate: { type: Date, required: true },
  archivedAt: { type: Date, default: null, index: true }
}, { timestamps: true, collection: 'homeworks' });

homeworkSchema.index({ teacher: 1, createdAt: -1 });
export const Homework = mongoose.model('Homework', homeworkSchema);
