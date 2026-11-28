import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Session } from '../models/Session.js';
import { Example } from '../models/Example.js';
import { Homework } from '../models/Homework.js';
import { HomeworkAssignment } from '../models/HomeworkAssignment.js';
import { HomeworkSubmission } from '../models/HomeworkSubmission.js';
import { HomeworkRecipient } from '../models/HomeworkRecipient.js';

export async function connectDB(uri) {
  mongoose.set('bufferCommands', false);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  // Create schema indexes before serving requests (including unique email and session expiry).
  await Promise.all([User.init(), Session.init(), Example.init(), Homework.init(), HomeworkAssignment.init(), HomeworkSubmission.init(), HomeworkRecipient.init()]);
  console.log('MongoDB connected');
}
export function closeDB() {
  return mongoose.disconnect();
}
export function databaseReady() {
  return mongoose.connection.readyState === 1;
}
