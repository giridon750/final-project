import { api } from '../lib/api.js';

export const homeworkApi = {
  teacherDashboard: signal => api('/homework/teacher/dashboard', { signal }),
  teacherHomework: signal => api('/homework/teacher/homework', { signal }),
  createHomework: data => api('/homework/teacher/homework', { method: 'POST', data }),
  updateHomework: (id, data) => api(`/homework/teacher/homework/${id}`, { method: 'PATCH', data }),
  archiveHomework: id => api(`/homework/teacher/homework/${id}`, { method: 'DELETE' }),
  parents: signal => api('/homework/teacher/parents', { signal }),
  students: signal => api('/homework/teacher/students', { signal }),
  assign: (homeworkId, studentIds) => api(`/homework/teacher/homework/${homeworkId}/assignments`, { method: 'POST', data: { studentIds } }),
  teacherSubmissions: signal => api('/homework/teacher/submissions', { signal }),
  review: (submissionId, teacherFeedback) => api(`/homework/teacher/submissions/${submissionId}/review`, { method: 'PATCH', data: { teacherFeedback } }),
  archiveTeacherSubmission: id => api(`/homework/teacher/submissions/${id}`, { method: 'DELETE' }),
  askAssistant: (question, studentId) => api('/assistant/teacher/ask', { method: 'POST', data: { question, ...(studentId ? { studentId } : {}) }, timeout: 30000 }),
  studentAssignments: signal => api('/homework/student/assignments', { signal }),
  studentWorkspace: signal => api('/homework/student/workspace', { signal }),
  closeWorkspace: () => api('/homework/student/workspace/close', { method: 'POST' }),
  submit: (assignmentId, data) => api(`/homework/student/assignments/${assignmentId}/submission`, { method: 'POST', data }),
  updateSubmission: (id, data) => api(`/homework/student/submissions/${id}`, { method: 'PATCH', data }),
  archiveSubmission: id => api(`/homework/student/submissions/${id}`, { method: 'DELETE' })
};
