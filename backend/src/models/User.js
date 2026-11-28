import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 80
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true,
    select: false
  },

  role: {
  type: String,
  enum: ['student', 'teacher', 'parent'],
  required: true,
  default: 'student'
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  studentPin: {
    type: String,
    match: /^\d{4,8}$/,
    unique: true,
    sparse: true,
    select: false
  },
  studentPinHash: {
    type: String,
    select: false
  }
}, { timestamps: true });
// A Parent owns at most one Student profile. The partial index leaves teacher/parent
// accounts and legacy unlinked records unaffected while closing concurrent-create races.
userSchema.index({ parent: 1 }, { name: 'student_parent_unique', unique: true, partialFilterExpression: { role: 'student', parent: { $type: 'objectId' } } });
export const User = mongoose.model('User', userSchema);
