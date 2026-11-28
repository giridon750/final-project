import mongoose from 'mongoose';

const homeworkSubmissionSchema = new mongoose.Schema({
  homework: { type: mongoose.Schema.Types.ObjectId, ref: 'Homework', required: true, index: true },
  assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'HomeworkAssignment', required: true, unique: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  content: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
  notes: { type: String, trim: true, maxlength: 2000, default: '' },
  timeSpentMinutes: { type: Number, min: 0, max: 1440, default: 0 },
  completed: { type: Boolean, default: true },
  completedAt: { type: Date, default: Date.now },
  submittedAt: { type: Date, default: Date.now },
  submissionStatus: { type: String, enum: ['pending_parent_review', 'forwarded_to_teacher', 'teacher_reviewed'], default: 'pending_parent_review', index: true },
  parentReviewStatus: { type: String, enum: ['pending', 'reviewed'], default: 'pending' },
  forwardingStatus: { type: String, enum: ['not_forwarded', 'forwarded'], default: 'not_forwarded', index: true },
  reviewStatus: { type: String, enum: ['pending', 'reviewed'], default: 'pending' },
  teacherFeedback: { type: String, trim: true, maxlength: 2000, default: '' },
  parentFeedback: { type: String, trim: true, maxlength: 2000, default: '' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt: { type: Date, default: null },
  parentReviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  parentReviewedAt: { type: Date, default: null },
  forwardedToTeacherAt: { type: Date, default: null, index: true },
  forwardedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  archivedAt: { type: Date, default: null, index: true },
  revisions: [{
    content: { type: String, required: true, maxlength: 5000 },
    notes: { type: String, default: '', maxlength: 2000 },
    timeSpentMinutes: { type: Number, min: 0, max: 1440 },
    editedAt: { type: Date, required: true },
    editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  }]
}, { timestamps: true, collection: 'homeworksubmissions' });

homeworkSubmissionSchema.index({ homework: 1, submittedAt: -1 });
homeworkSubmissionSchema.index({ student: 1, submittedAt: -1 });
export const HomeworkSubmission = mongoose.model('HomeworkSubmission', homeworkSubmissionSchema);
