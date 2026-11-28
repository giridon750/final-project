import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { Homework } from '../models/Homework.js';
import { HomeworkAssignment } from '../models/HomeworkAssignment.js';
import { HomeworkRecipient } from '../models/HomeworkRecipient.js';
import { HomeworkSubmission } from '../models/HomeworkSubmission.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { Session } from '../models/Session.js';
import { signSession } from '../utils/sessionToken.js';

const idOf = value => value?._id?.toString?.() || value?.toString?.() || value;
const studentDto = user => ({ id: idOf(user), name: user.name });
const submissionStatus = submission => submission.submissionStatus || (submission.forwardedToTeacherAt ? 'forwarded_to_teacher' : 'pending_parent_review');
const homeworkDto = homework => ({
  id: idOf(homework), title: homework.title, description: homework.description,
  subject: homework.subject || '', dueDate: homework.dueDate, createdAt: homework.createdAt
});

async function ownStudent(parentId, studentId, studentPin) {
  const student = await User.findOne({ _id: studentId, role: 'student', parent: parentId }).select('+studentPinHash +studentPin');
  const valid = student && (student.studentPinHash
    ? await bcrypt.compare(studentPin, student.studentPinHash)
    : student.studentPin === studentPin);
  if (valid && student && !student.studentPinHash && student.studentPin) {
    student.studentPinHash = await bcrypt.hash(studentPin, 12);
    student.studentPin = undefined;
    await student.save();
  }
  if (!valid) throw new AppError(403, 'Student access is not allowed.', 'FORBIDDEN');
  return student;
}

export async function openWorkspace(parentId, studentId, studentPin, config) {
  await ownStudent(parentId, studentId, studentPin);
  await Session.deleteMany({ user: parentId, kind: 'studentWorkspace' });
  const session = await Session.create({ user: parentId, student: studentId, kind: 'studentWorkspace', expiresAt: new Date(Date.now() + 30 * 60 * 1000) });
  return { token: signSession(parentId, session.id, config), expiresAt: session.expiresAt };
}

export async function createStudent(parentId, input) {
  const existingChild = await User.exists({ parent: parentId, role: 'student' });
  if (existingChild) throw new AppError(409, 'This Parent account already has a Student profile.', 'ONE_STUDENT_PER_PARENT');
  const existingStudents = await User.find({ role: 'student' }).select('+studentPin +studentPinHash').lean();
  const duplicate = await Promise.any(existingStudents.map(async student => {
    if (student.studentPin === input.studentPin) return true;
    return Boolean(student.studentPinHash && await bcrypt.compare(input.studentPin, student.studentPinHash));
  })).catch(() => false);
  if (duplicate) throw new AppError(409, 'Student PIN is already in use.', 'DUPLICATE_STUDENT_PIN');
  const student = await User.create({
    name: input.name,
    email: `student-${randomUUID()}@local.invalid`,
    passwordHash: await bcrypt.hash(randomUUID(), 12),
    role: 'student',
    parent: parentId,
    studentPinHash: await bcrypt.hash(input.studentPin, 12)
  });
  return studentDto(student);
}

export async function closeWorkspace(parentId, sessionId) {
  await Session.deleteOne({ _id: sessionId, user: parentId, kind: 'studentWorkspace' });
}

export async function listStudents(parentId) {
  const students = await User.find({ parent: parentId, role: 'student' }).select('name').sort({ name: 1, _id: 1 }).lean();
  return students.map(studentDto);
}

export async function availableHomework(parentId) {
  const recipients = await HomeworkRecipient.find({ parent: parentId })
    .sort({ sentAt: -1, _id: -1 })
    .populate('homework', 'title description subject dueDate createdAt archivedAt')
    .lean();
  const assignments = await HomeworkAssignment.find({ parent: parentId, student: { $ne: null } }).select('_id homework').lean();
  const byHomework = new Map(assignments.map(item => [item.homework.toString(), item]));
  const submissionRows = await HomeworkSubmission.find({ assignment: { $in: assignments.map(item => item._id) } }).select('assignment').lean();
  const submittedAssignments = new Set(submissionRows.map(item => item.assignment.toString()));
  return recipients.filter(item => item.homework && !item.homework.archivedAt).map(item => ({
    recipientId: item._id.toString(),
    sentAt: item.sentAt,
    assignmentId: byHomework.get(item.homework._id.toString())?._id?.toString() || null,
    hasSubmission: Boolean(byHomework.get(item.homework._id.toString()) && submittedAssignments.has(byHomework.get(item.homework._id.toString())._id.toString())),
    homework: homeworkDto(item.homework)
  }));
}

export async function assignHomework(parentId, homeworkId, studentId) {
  const [recipient, student, homework] = await Promise.all([
    HomeworkRecipient.findOne({ homework: homeworkId, parent: parentId }).lean(),
    User.findOne({ _id: studentId, role: 'student', parent: parentId }).select('_id').lean(),
    Homework.findById(homeworkId).select('teacher').lean()
  ]);
  if (!recipient || !homework) throw new AppError(404, 'Homework is not available to this parent.', 'NOT_FOUND');
  if (!student) throw new AppError(403, 'Student does not belong to this parent.', 'FORBIDDEN');
  const existing = await HomeworkAssignment.exists({ homework: homeworkId, student: studentId });
  if (existing) return { assignedCount: 0, skippedCount: 1 };
  await HomeworkAssignment.create({ homework: homeworkId, teacher: homework.teacher, parent: parentId, student: studentId });
  return { assignedCount: 1, skippedCount: 0 };
}

export async function submissions(parentId) {
  const assignments = await HomeworkAssignment.find({ parent: parentId, student: { $ne: null } })
    .sort({ assignedAt: -1, _id: -1 })
    .populate('homework', 'title subject dueDate')
    .populate('student', 'name studentPin')
    .lean();
  const rows = await HomeworkSubmission.find({ assignment: { $in: assignments.map(item => item._id) }, archivedAt: null }).lean();
  const byAssignment = new Map(rows.map(item => [item.assignment.toString(), item]));
  return assignments.filter(item => item.homework && item.student && byAssignment.has(item._id.toString())).map(item => {
    const submission = byAssignment.get(item._id.toString());
    return {
      assignmentId: item._id.toString(), homework: homeworkDto(item.homework), student: studentDto(item.student),
      assignedAt: item.assignedAt,
      submission: submission ? {
        id: submission._id.toString(), content: submission.content, notes: submission.notes,
        timeSpentMinutes: submission.timeSpentMinutes, completed: submission.completed,
        submissionStatus: submissionStatus(submission), parentReviewStatus: submission.parentReviewStatus || 'pending', forwardingStatus: submission.forwardingStatus || (submission.forwardedToTeacherAt ? 'forwarded' : 'not_forwarded'),
        submittedAt: submission.submittedAt, reviewStatus: submission.reviewStatus,
        parentFeedback: submission.parentFeedback, parentReviewedAt: submission.parentReviewedAt || submission.reviewedAt,
        forwardedToTeacherAt: submission.forwardedToTeacherAt,
        teacherReviewStatus: submission.reviewStatus || 'pending', teacherFeedback: submission.teacherFeedback || '', teacherReviewedAt: submission.reviewedAt
      } : null
    };
  });
}

export async function review(parentId, submissionId, parentFeedback) {
  const submission = await HomeworkSubmission.findOne({ _id: submissionId, archivedAt: null }).lean();
  if (!submission) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  const assignment = await HomeworkAssignment.findOne({ _id: submission.assignment, parent: parentId }).lean();
  if (!assignment) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  if (submission.forwardedToTeacherAt || submission.forwardingStatus === 'forwarded') throw new AppError(409, 'This submission has already been forwarded.', 'ALREADY_FORWARDED');
  const parentReviewedAt = new Date();
  const updated = await HomeworkSubmission.findByIdAndUpdate(submissionId, {
    $set: { submissionStatus: 'forwarded_to_teacher', parentReviewStatus: 'reviewed', forwardingStatus: 'forwarded', parentFeedback, parentReviewedBy: parentId, parentReviewedAt, forwardedToTeacherAt: parentReviewedAt, forwardedBy: parentId }
  }, { new: true, runValidators: true });
  return { id: updated._id.toString(), submissionStatus: updated.submissionStatus, parentReviewStatus: updated.parentReviewStatus, forwardingStatus: updated.forwardingStatus, parentFeedback: updated.parentFeedback, parentReviewedAt: updated.parentReviewedAt, forwardedToTeacherAt: updated.forwardedToTeacherAt };
}

export async function archiveSubmission(parentId, submissionId) {
  const submission = await HomeworkSubmission.findOne({ _id: submissionId, archivedAt: null }).lean();
  if (!submission) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  const assignment = await HomeworkAssignment.findOne({ _id: submission.assignment, parent: parentId }).select('_id').lean();
  if (!assignment) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  const updated = await HomeworkSubmission.findOneAndUpdate(
    { _id: submissionId, archivedAt: null },
    { $set: { archivedAt: new Date() } },
    { new: true }
  ).lean();
  return { id: updated._id.toString(), archivedAt: updated.archivedAt };
}
