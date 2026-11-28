import mongoose from 'mongoose';

const homeworkRecipientSchema = new mongoose.Schema({
  homework: { type: mongoose.Schema.Types.ObjectId, ref: 'Homework', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sentAt: { type: Date, default: Date.now }
}, { timestamps: true, collection: 'homeworkrecipients' });

homeworkRecipientSchema.index({ homework: 1, parent: 1 }, { unique: true });
homeworkRecipientSchema.index({ parent: 1, sentAt: -1 });

export const HomeworkRecipient = mongoose.model('HomeworkRecipient', homeworkRecipientSchema);
