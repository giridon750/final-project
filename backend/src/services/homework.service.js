import { Homework } from '../models/Homework.js';
import { HomeworkAssignment } from '../models/HomeworkAssignment.js';
import { HomeworkSubmission } from '../models/HomeworkSubmission.js';
import { HomeworkRecipient } from '../models/HomeworkRecipient.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const idOf = value => value?._id?.toString?.() || value?.toString?.() || value;
const userDto = user => user && ({ id: idOf(user), name: user.name, email: user.email });
const submissionStatus = submission => submission.submissionStatus || (submission.forwardedToTeacherAt ? 'forwarded_to_teacher' : 'pending_parent_review');

function statusFor(homework, assignedCount, submittedCount) {
  if (!assignedCount) return 'draft';
  if (submittedCount === assignedCount) return 'completed';
  return homework.dueDate < new Date() ? 'overdue' : 'active';
}

function homeworkDto(homework, assignedCount = 0, submittedCount = 0) {
  return {
    id: idOf(homework),
    title: homework.title,
    description: homework.description,
    subject: homework.subject || '',
    dueDate: homework.dueDate,
    createdAt: homework.createdAt,
    updatedAt: homework.updatedAt,
    teacher: homework.teacher ? { id: idOf(homework.teacher), name: homework.teacher.name } : null,
    assignedCount,
    submittedCount,
    pendingSubmissionCount: Math.max(assignedCount - submittedCount, 0),
    status: statusFor(homework, assignedCount, submittedCount)
  };
}

async function countsForHomeworkIds(homeworkIds) {
  if (!homeworkIds.length) return new Map();
  const [assignments, submissions] = await Promise.all([
    HomeworkAssignment.aggregate([{ $match: { homework: { $in: homeworkIds } } }, { $group: { _id: '$homework', count: { $sum: 1 } } }]),
    HomeworkSubmission.aggregate([{ $match: { homework: { $in: homeworkIds }, archivedAt: null } }, { $group: { _id: '$homework', count: { $sum: 1 } } }])
  ]);
  const result = new Map();
  assignments.forEach(item => result.set(item._id.toString(), { assigned: item.count, submitted: 0 }));
  submissions.forEach(item => {
    const current = result.get(item._id.toString()) || { assigned: 0, submitted: 0 };
    current.submitted = item.count;
    result.set(item._id.toString(), current);
  });
  return result;
}

export async function create(teacherId, input) {
  return homeworkDto(await Homework.create({ ...input, teacher: teacherId }));
}

export async function listTeacherHomework(teacherId) {
  const homeworks = await Homework.find({ teacher: teacherId, archivedAt: null }).sort({ createdAt: -1, _id: -1 }).lean();
  const counts = await countsForHomeworkIds(homeworks.map(item => item._id));
  return homeworks.map(item => {
    const count = counts.get(item._id.toString()) || { assigned: 0, submitted: 0 };
    return homeworkDto(item, count.assigned, count.submitted);
  });
}

export async function listParents() {
  const parents = await User.find({ role: 'parent' }).select('name email').sort({ name: 1, _id: 1 }).lean();
  return parents.map(userDto);
}

export async function listStudents() {
  const students = await User.find({ role: 'student', parent: { $ne: null } })
    .select('name parent').populate('parent', 'name').sort({ name: 1, _id: 1 }).lean();
  return students.map(student => ({ id: idOf(student), name: student.name, parent: student.parent ? { id: idOf(student.parent), name: student.parent.name } : null }));
}

export async function assignStudents(teacherId, homeworkId, studentIds) {
  const homework = await Homework.findOne({ _id: homeworkId, teacher: teacherId, archivedAt: null }).lean();
  if (!homework) throw new AppError(404, 'Homework not found.', 'NOT_FOUND');
  const students = await User.find({ _id: { $in: studentIds }, role: 'student', parent: { $ne: null } }).select('_id parent').lean();
  if (students.length !== studentIds.length) throw new AppError(400, 'One or more students are unavailable.', 'VALIDATION_ERROR');
  const parentIds = [...new Set(students.map(student => student.parent.toString()))];
  const existingRecipients = await HomeworkRecipient.find({ homework: homeworkId, parent: { $in: parentIds } }).select('parent').lean();
  const existingParents = new Set(existingRecipients.map(item => item.parent.toString()));
  const freshParents = parentIds.filter(parent => !existingParents.has(parent));
  if (freshParents.length) {
    await HomeworkRecipient.bulkWrite(freshParents.map(parent => ({ updateOne: { filter: { homework: homeworkId, parent }, update: { $setOnInsert: { homework: homeworkId, teacher: teacherId, parent } }, upsert: true } })));
  }
  return { assignedCount: freshParents.length, skippedCount: parentIds.length - freshParents.length };
}

export async function studentAssignments(studentId) {
  const assignments = await HomeworkAssignment.find({ student: studentId, parent: { $ne: null } })
    .sort({ assignedAt: -1, _id: -1 })
    .populate({ path: 'homework', select: 'title description subject dueDate createdAt teacher archivedAt', populate: { path: 'teacher', select: 'name' } })
    .lean();
  const assignmentIds = assignments.map(item => item._id);
  const homeworkIds = assignments.map(item => item.homework?._id || item.homework).filter(Boolean);
  const submissionRows = await HomeworkSubmission.find({ archivedAt: null, $or: [{ assignment: { $in: assignmentIds } }, { student: studentId, homework: { $in: homeworkIds } }] }).lean();
  const submissions = new Map(submissionRows.map(item => [item.assignment.toString(), item]));
  const submissionsByHomework = new Map(submissionRows.map(item => [item.homework.toString(), item]));
  return assignments.filter(item => item.homework && !item.homework.archivedAt).map(item => {
    const submission = submissions.get(item._id.toString()) || submissionsByHomework.get(item.homework._id.toString());
    return {
      id: item._id.toString(),
      assignedAt: item.assignedAt,
      assignmentStatus: item.status || 'assigned',
      homework: homeworkDto(item.homework),
      submission: submission ? {
        id: submission._id.toString(), content: submission.content, submittedAt: submission.submittedAt,
        notes: submission.notes, timeSpentMinutes: submission.timeSpentMinutes, completed: submission.completed,
        submissionStatus: submissionStatus(submission), parentReviewStatus: submission.parentReviewStatus || 'pending', forwardingStatus: submission.forwardingStatus || (submission.forwardedToTeacherAt ? 'forwarded' : 'not_forwarded'),
        reviewStatus: submission.reviewStatus, teacherFeedback: submission.teacherFeedback,
        parentFeedback: submission.parentFeedback, reviewedAt: submission.reviewedAt,
        forwardedToTeacherAt: submission.forwardedToTeacherAt
      } : null
    };
  });
}

export async function studentWorkspace(studentId) {
  const student = await User.findOne({ _id: studentId, role: 'student' }).select('name').lean();
  if (!student) throw new AppError(404, 'Student workspace not found.', 'NOT_FOUND');
  return { student: { id: student._id.toString(), name: student.name }, items: await studentAssignments(studentId) };
}

export async function submit(studentId, assignmentId, input) {
  const assignment = await HomeworkAssignment.findOne({ _id: assignmentId, student: studentId, parent: { $ne: null } }).lean();
  if (!assignment) throw new AppError(404, 'Homework assignment not found.', 'NOT_FOUND');
  const exists = await HomeworkSubmission.exists({ assignment: assignmentId });
  if (exists) throw new AppError(409, 'This homework has already been submitted.', 'DUPLICATE_SUBMISSION');
  const submission = await HomeworkSubmission.create({
    homework: assignment.homework,
    assignment: assignment._id,
    student: studentId,
    parent: assignment.parent,
    content: input.content,
    notes: input.notes || '',
    timeSpentMinutes: input.timeSpentMinutes || 0,
    completed: true, submissionStatus: 'pending_parent_review', parentReviewStatus: 'pending', forwardingStatus: 'not_forwarded',
    completedAt: new Date()
  });
  return { id: submission._id.toString(), submittedAt: submission.submittedAt, submissionStatus: submission.submissionStatus, parentReviewStatus: submission.parentReviewStatus, forwardingStatus: submission.forwardingStatus };
}

export async function updateHomework(teacherId, homeworkId, input) {
  const updated = await Homework.findOneAndUpdate({ _id: homeworkId, teacher: teacherId, archivedAt: null }, { $set: input }, { new: true, runValidators: true }).lean();
  if (!updated) throw new AppError(404, 'Homework not found.', 'NOT_FOUND');
  return homeworkDto(updated);
}

export async function archiveHomework(teacherId, homeworkId) {
  const updated = await Homework.findOneAndUpdate({ _id: homeworkId, teacher: teacherId, archivedAt: null }, { $set: { archivedAt: new Date() } }, { new: true }).lean();
  if (!updated) throw new AppError(404, 'Homework not found.', 'NOT_FOUND');
  return { id: updated._id.toString(), archivedAt: updated.archivedAt };
}

export async function archiveParentAssignment(parentId, assignmentId) {
  const assignment = await HomeworkAssignment.findOne({ _id: assignmentId, parent: parentId, student: { $ne: null } }).select('_id').lean();
  if (!assignment) throw new AppError(404, 'Homework assignment not found.', 'NOT_FOUND');
  const hasSubmission = await HomeworkSubmission.exists({ assignment: assignmentId });
  if (hasSubmission) throw new AppError(409, 'This assignment has submission history and cannot be deleted.', 'ASSIGNMENT_HAS_HISTORY');
  await HomeworkAssignment.deleteOne({ _id: assignmentId, parent: parentId });
  return { id: assignmentId, deleted: true };
}

export async function updateSubmission(studentId, submissionId, input) {
  const submission = await HomeworkSubmission.findOne({ _id: submissionId, student: studentId, archivedAt: null }).lean();
  if (!submission) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  if (submission.forwardedToTeacherAt || submission.forwardingStatus === 'forwarded' || submission.reviewStatus === 'reviewed') throw new AppError(403, 'This submission can no longer be edited.', 'SUBMISSION_LOCKED');
  const revision = { content: submission.content, notes: submission.notes || '', timeSpentMinutes: submission.timeSpentMinutes || 0, editedAt: new Date(), editedBy: studentId };
  const updated = await HomeworkSubmission.findByIdAndUpdate(submissionId, { $set: input, $push: { revisions: revision } }, { new: true, runValidators: true }).lean();
  return { id: updated._id.toString(), content: updated.content, notes: updated.notes, timeSpentMinutes: updated.timeSpentMinutes, revisionCount: updated.revisions.length };
}

export async function archiveSubmission(studentId, submissionId) {
  const submission = await HomeworkSubmission.findOne({ _id: submissionId, student: studentId, archivedAt: null }).lean();
  if (!submission) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  const updated = await HomeworkSubmission.findByIdAndUpdate(submissionId, { $set: { archivedAt: new Date() } }, { new: true }).lean();
  return { id: updated._id.toString(), archivedAt: updated.archivedAt };
}

export async function teacherSubmissions(teacherId) {
  const assignments = await HomeworkAssignment.find({ teacher: teacherId, student: { $ne: null } })
    .sort({ assignedAt: -1, _id: -1 })
    .populate('homework', 'title subject dueDate archivedAt')
    .populate('student', 'name email')
    .lean();
  const submissionRows = await HomeworkSubmission.find({ assignment: { $in: assignments.map(item => item._id) }, archivedAt: null, $or: [{ forwardingStatus: 'forwarded' }, { forwardedToTeacherAt: { $ne: null } }] }).lean();
  const submissions = new Map(submissionRows.map(item => [item.assignment.toString(), item]));
  return assignments.filter(item => item.homework && !item.homework.archivedAt && item.student && submissions.has(item._id.toString())).map(item => {
    const submission = submissions.get(item._id.toString());
    return {
      assignmentId: item._id.toString(),
      homework: { id: idOf(item.homework), title: item.homework.title, subject: item.homework.subject || '', dueDate: item.homework.dueDate },
      student: userDto(item.student),
      assignedAt: item.assignedAt,
      submission: submission ? {
        id: submission._id.toString(), content: submission.content, submittedAt: submission.submittedAt,
        notes: submission.notes, timeSpentMinutes: submission.timeSpentMinutes, completed: submission.completed,
        submissionStatus: submissionStatus(submission), parentReviewStatus: submission.parentReviewStatus || 'pending', forwardingStatus: 'forwarded',
        reviewStatus: submission.reviewStatus, teacherFeedback: submission.teacherFeedback,
        parentFeedback: submission.parentFeedback, reviewedAt: submission.reviewedAt,
        forwardedToTeacherAt: submission.forwardedToTeacherAt
      } : null
    };
  });
}

export async function review(teacherId, submissionId, input) {
  const submission = await HomeworkSubmission.findOne({ _id: submissionId, archivedAt: null }).lean();
  if (!submission) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  const assignment = await HomeworkAssignment.findOne({ _id: submission.assignment, teacher: teacherId }).lean();
  if (!assignment) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  if (submissionStatus(submission) === 'pending_parent_review' || !submission.forwardedToTeacherAt) throw new AppError(403, 'Parent forwarding is required before teacher review.', 'FORWARDING_REQUIRED');
  const updated = await HomeworkSubmission.findByIdAndUpdate(submissionId, {
    $set: { reviewStatus: 'reviewed', submissionStatus: 'teacher_reviewed', teacherFeedback: input.teacherFeedback, reviewedBy: teacherId, reviewedAt: new Date() }
  }, { new: true, runValidators: true });
  return {
    id: updated._id.toString(), reviewStatus: updated.reviewStatus,
    teacherFeedback: updated.teacherFeedback, reviewedAt: updated.reviewedAt
  };
}

export async function archiveTeacherSubmission(teacherId, submissionId) {
  const submission = await HomeworkSubmission.findOne({ _id: submissionId, archivedAt: null }).lean();
  if (!submission) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  const assignment = await HomeworkAssignment.findOne({ _id: submission.assignment, teacher: teacherId }).select('_id').lean();
  if (!assignment) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  if (submissionStatus(submission) === 'pending_parent_review' || !submission.forwardedToTeacherAt) {
    throw new AppError(403, 'Parent forwarding is required before teacher deletion.', 'FORWARDING_REQUIRED');
  }
  const updated = await HomeworkSubmission.findOneAndUpdate(
    { _id: submissionId, archivedAt: null },
    { $set: { archivedAt: new Date() } },
    { new: true }
  ).lean();
  return { id: updated._id.toString(), archivedAt: updated.archivedAt };
}

export async function dashboard(teacherId) {
  const homeworks = await listTeacherHomework(teacherId);
  const totalCreatedHomework = homeworks.length;
  const activeAssignedHomework = homeworks.filter(item => item.assignedCount > 0 && item.status !== 'completed').length;
  const pendingSubmissions = homeworks.reduce((total, item) => total + item.pendingSubmissionCount, 0);
  const submittedHomework = homeworks.reduce((total, item) => total + item.submittedCount, 0);
  return { totalCreatedHomework, activeAssignedHomework, pendingSubmissions, submittedHomework, recentHomework: homeworks.slice(0, 5) };
}
