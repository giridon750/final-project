import { HomeworkAssignment } from '../models/HomeworkAssignment.js';
import { HomeworkSubmission } from '../models/HomeworkSubmission.js';
import { Homework } from '../models/Homework.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const normalize = value => value.toLocaleLowerCase().replace(/\s+/g, ' ').trim();
const dateValue = value => value ? new Date(value).toISOString() : null;
const languageFor = question => {
  const tamilWords = (question.match(/[\u0B80-\u0BFF]+/g) || []).length;
  const englishWords = (question.match(/[A-Za-z]+/g) || []).length;
  return tamilWords >= englishWords && tamilWords > 0 ? 'ta-IN' : 'en-IN';
};

function findStudent(question, assignments, studentId) {
  if (studentId) {
    const selected = assignments.find(item => item.student?._id.toString() === studentId);
    if (!selected?.student) throw new AppError(404, 'Student submission context was not found.', 'STUDENT_NOT_FOUND');
    return selected.student;
  }
  const normalizedQuestion = normalize(question);
  const matches = assignments
    .map(item => item.student)
    .filter(Boolean)
    .filter((student, index, all) => all.findIndex(candidate => candidate._id.toString() === student._id.toString()) === index)
    .filter(student => normalizedQuestion.includes(normalize(student.name)))
    .sort((a, b) => b.name.length - a.name.length);
  if (!matches.length) throw new AppError(400, 'Mention the Student name you want to ask about.', 'STUDENT_NOT_IDENTIFIED');
  if (matches.length > 1) throw new AppError(409, 'More than one assigned Student matches that question. Please ask about one Student at a time.', 'AMBIGUOUS_STUDENT');
  return matches[0];
}

function promptFor(question, student, rows) {
  const responseLanguage = languageFor(question);
  const languageName = responseLanguage === 'ta-IN' ? 'Tamil using Tamil script' : 'English';
  const records = rows.map(({ assignment, submission }) => ({
    homework: {
      title: assignment.homework?.title || 'Unavailable',
      subject: assignment.homework?.subject || '',
      dueDate: dateValue(assignment.homework?.dueDate),
      assignedAt: dateValue(assignment.assignedAt)
    },
    submission: submission ? {
      completed: Boolean(submission.completed),
      submittedAt: dateValue(submission.submittedAt),
      submissionStatus: submission.submissionStatus,
      parentReviewStatus: submission.parentReviewStatus,
      parentFeedback: submission.parentFeedback || ''
    } : null
  }));
  return `You are a school assistant helping a teacher. Answer briefly, accurately, and professionally.

The required response language for this request is: ${languageName}.
You MUST write the complete answer in that language. Do not translate it into another language, transliterate Tamil into English characters, or switch languages because the records contain English homework titles.

Response language rules:
- Detect the language used in the Teacher question.
- If the question is predominantly Tamil, answer completely in simple, natural Tamil. Do not switch to English or mix languages unnecessarily.
- If the question is predominantly English, answer completely in English.
- If the question mixes Tamil and English, respond naturally in the dominant language of the question; retain only necessary proper nouns or technical terms.

Use only the supplied authorized records. Never guess, infer, or invent counts, dates, statuses, homework details, or Parent feedback. If information is unavailable, say it is unavailable. Do not mention internal IDs. The selected Student is already shown in the interface context, so do not repeat the Student name unnecessarily; use it only when needed for clarity.

Teacher question:
${question}

Selected Student context: "${student.name}"
Authorized records for the selected Student:
${JSON.stringify(records)}`;
}

async function generateText(prompt, config, maxOutputTokens = 220) {
  if (!config.geminiApiKey) throw new AppError(503, 'The Gemini assistant is not configured. Add GEMINI_API_KEY to backend/.env.', 'AI_NOT_CONFIGURED');
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;
  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.1, maxOutputTokens } })
    });
  } catch {
    throw new AppError(502, 'The Gemini service could not be reached.', 'AI_UNAVAILABLE');
  }
  if (!response.ok) throw new AppError(502, 'The Gemini service could not answer right now.', 'AI_UNAVAILABLE');
  const payload = await response.json();
  const text = payload.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
  if (!text) throw new AppError(502, 'The Gemini service returned no answer.', 'AI_EMPTY_RESPONSE');
  return text;
}

export async function answer(teacherId, question, config, studentId) {
  const assignments = await HomeworkAssignment.find({ teacher: teacherId })
    .select('student homework assignedAt')
    .populate('student', 'name')
    .populate('homework', 'title subject dueDate')
    .lean();
  const student = findStudent(question, assignments, studentId);
  const studentAssignments = assignments.filter(item => item.student?._id.toString() === student._id.toString());
  const submissions = await HomeworkSubmission.find({ assignment: { $in: studentAssignments.map(item => item._id) } })
    .select('assignment completed submittedAt submissionStatus parentReviewStatus parentFeedback')
    .lean();
  const byAssignment = new Map(submissions.map(item => [item.assignment.toString(), item]));
  const responseLanguage = languageFor(question);
  const prompt = promptFor(question, student, studentAssignments.map(assignment => ({ assignment, submission: byAssignment.get(assignment._id.toString()) })));
  const text = await generateText(prompt, config);
  return { answer: text, language: responseLanguage, student: { name: student.name } };
}

export async function rewriteParentFeedback(parentId, submissionId, parentFeedback, config) {
  const submission = await HomeworkSubmission.findById(submissionId).select('assignment forwardingStatus forwardedToTeacherAt').lean();
  if (!submission) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  const assignment = await HomeworkAssignment.findOne({ _id: submission.assignment, parent: parentId }).select('_id').lean();
  if (!assignment) throw new AppError(404, 'Submission not found.', 'NOT_FOUND');
  if (submission.forwardedToTeacherAt || submission.forwardingStatus === 'forwarded') throw new AppError(409, 'This submission has already been forwarded.', 'ALREADY_FORWARDED');
  const responseLanguage = languageFor(parentFeedback);
  const languageName = responseLanguage === 'ta-IN' ? 'Tamil using Tamil script' : 'English';
  const prompt = `You are a school communication writing assistant. Rewrite the Parent's feedback into one short, clear, polite, professional message.

The required output language is ${languageName}. Write the complete message in that language. Do not translate it into another language, mix languages unnecessarily, or transliterate Tamil into English characters.
Preserve the Parent's original meaning and intention. Correct grammar and sentence structure only. Do not add facts, excuses, requests, dates, names, or other information that the Parent did not provide. Return only the rewritten message, with no quotation marks or explanation.

Parent feedback:
${parentFeedback}`;
  return { answer: await generateText(prompt, config, 160), language: responseLanguage };
}

export async function main(user, input, config) {
  const navigation = directRouteFor(user.role, input.question) || routeFor(user.role, input.question);
  if (navigation) return { answer: `Opening ${navigation.label}.`, navigateTo: navigation };
  let records = [];
  if (user.role === 'teacher') {
    const homeworks = await Homework.find({ teacher: user.id, archivedAt: null }).select('title subject dueDate').lean();
    const assignments = await HomeworkAssignment.find({ teacher: user.id }).select('_id student homework').lean();
    const submissions = await HomeworkSubmission.find({ assignment: { $in: assignments.map(item => item._id) }, archivedAt: null }).select('student homework submittedAt submissionStatus reviewStatus forwardingStatus parentFeedback').lean();
    const counts = await User.aggregate([{ $match: { role: { $in: ['teacher', 'parent', 'student'] } } }, { $group: { _id: '$role', count: { $sum: 1 } } }]);
    records = { role: user.role, homeworkCount: homeworks.length, assignmentCount: assignments.length, submissionCount: submissions.length, ...Object.fromEntries(counts.map(item => [`${item._id}Count`, item.count])), submissions };
  } else if (user.role === 'parent') {
    const assignments = await HomeworkAssignment.find({ parent: user.id }).select('_id student homework').lean();
    const submissions = await HomeworkSubmission.find({ assignment: { $in: assignments.map(item => item._id) }, archivedAt: null }).select('student homework submittedAt submissionStatus reviewStatus forwardingStatus parentFeedback').lean();
    records = { role: user.role, studentCount: await User.countDocuments({ parent: user.id, role: 'student' }), homeworkCount: await Homework.countDocuments({ archivedAt: null }), assignmentCount: assignments.length, submissionCount: submissions.length, submissions };
  } else if (user.role === 'student') {
    const assignments = await HomeworkAssignment.find({ student: user.id }).select('_id homework').lean();
    const submissions = await HomeworkSubmission.find({ assignment: { $in: assignments.map(item => item._id) }, archivedAt: null }).select('homework submittedAt submissionStatus reviewStatus parentFeedback teacherFeedback').lean();
    records = { role: user.role, homeworkCount: assignments.length, submissionCount: submissions.length, submissions };
  } else {
    records = { role: user.role, message: 'Only records available to this account can be summarized.' };
  }
  const responseLanguage = languageFor(input.question);
  const prompt = `You are the Main School Assistant. Understand natural school conversations, including casual spoken Tamil, Tanglish (Tamil written with English letters), English, incomplete phrases, speech-recognition mistakes, and follow-up questions. Interpret the user's intended school meaning using the conversation context and actual record names. Ask one short clarification only when the request is genuinely ambiguous.

Answer briefly and naturally in ${responseLanguage === 'ta-IN' ? 'Tamil using Tamil script' : 'English'}. Do not transliterate Tamil into English characters or switch languages unnecessarily. Use only the authorized school records below. Never invent data, expose IDs, or claim an action was completed unless the backend result says so.

Previous conversation context:
${input.context || 'None'}

Current question: ${input.question}
Authorized records: ${JSON.stringify(records)}`;
  return { answer: await generateText(prompt, config), language: responseLanguage };
}

function directRouteFor(role, question) {
  const value = question.toLocaleLowerCase();
  if (!/(open|show|go|navigate|page|screen|போ|திற|காட்டு|செல்)/i.test(value)) return null;
  const common = [{ terms: ['homework', 'assignment', 'வீட்டுப்பாடம்'], path: role === 'teacher' ? '/teacher/homework' : role === 'parent' ? '/parent-dashboard' : '/dashboard', label: 'Homework' }, { terms: ['submission', 'review', 'சமர்ப்ப'], path: role === 'teacher' ? '/teacher/submissions' : role === 'parent' ? '/parent-dashboard' : '/dashboard', label: 'Submission Review' }, { terms: ['student', 'மாணவர்'], path: '/dashboard', label: 'Student page' }];
  const match = common.find(route => route.terms.some(term => value.includes(term)));
  if (match) return { path: match.path, label: match.label };
  if (value.includes('dashboard') || value.includes('home')) return { path: role === 'teacher' ? '/teacher-dashboard' : role === 'parent' ? '/parent-dashboard' : '/dashboard', label: 'Dashboard' };
  return null;
}

function routeFor(role, question) {
  const value = question.toLocaleLowerCase();
  const wantsOpen = /\b(open|show|go|navigate|take me|போ|திற|காட்டு|செல்)\b/i.test(value);
  if (!wantsOpen) return null;
  const routes = role === 'teacher'
    ? [{ terms: ['submission', 'review', 'சமர்ப்ப', 'review'], path: '/teacher/submissions', label: 'Submissions & Review' }, { terms: ['assign', 'assignment', 'ஒதுக்க'], path: '/teacher/assign-homework', label: 'Assign Homework' }, { terms: ['create homework', 'new homework', 'புதிய homework'], path: '/teacher/create-homework', label: 'Create Homework' }, { terms: ['homework list', 'all homework', 'homework', 'வீட்டுப்பாட'], path: '/teacher/homework', label: 'Homework List' }, { terms: ['dashboard', 'முகப்பு'], path: '/teacher-dashboard', label: 'Teacher Dashboard' }]
    : role === 'parent'
      ? [{ terms: ['dashboard', 'முகப்பு', 'home'], path: '/parent-dashboard', label: 'Parent Dashboard' }, { terms: ['profile', 'சுயவிவரம்'], path: '/profile', label: 'Profile' }, { terms: ['settings', 'அமைப்ப'], path: '/settings', label: 'Settings' }]
      : [{ terms: ['dashboard', 'முகப்பு', 'home'], path: '/dashboard', label: 'Student Dashboard' }, { terms: ['profile', 'சுயவிவரம்'], path: '/profile', label: 'Profile' }, { terms: ['settings', 'அமைப்ப'], path: '/settings', label: 'Settings' }];
  const match = routes.find(route => route.terms.some(term => value.includes(term)));
  return match ? { path: match.path, label: match.label } : null;
}
