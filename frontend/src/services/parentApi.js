import { api } from '../lib/api.js';

export const parentApi = {
  students: signal => api('/homework/parent/students', { signal }),
  createStudent: data => api('/homework/parent/students', { method: 'POST', data }),
  openStudentWorkspace: (studentId, studentPin) => api(`/homework/parent/students/${studentId}/access`, { method: 'POST', data: { studentPin } }),
  homework: signal => api('/homework/parent/homework', { signal }),
  assign: (homeworkId, studentId) => api(`/homework/parent/homework/${homeworkId}/assignments`, { method: 'POST', data: { studentId } }),
  archiveAssignment: id => api(`/homework/parent/assignments/${id}`, { method: 'DELETE' }),
  submissions: signal => api('/homework/parent/submissions', { signal }),
  forward: (submissionId, parentFeedback) => api(`/homework/parent/submissions/${submissionId}/review`, { method: 'PATCH', data: { parentFeedback } }),
  review: (submissionId, parentFeedback) => api(`/homework/parent/submissions/${submissionId}/review`, { method: 'PATCH', data: { parentFeedback } }),
  archiveSubmission: id => api(`/homework/parent/submissions/${id}`, { method: 'DELETE' }),
  rewriteFeedback: (submissionId, parentFeedback) => api(`/assistant/parent/rewrite-feedback/${submissionId}`, { method: 'POST', data: { parentFeedback }, timeout: 30000 })
};
