import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { Field } from '../../components/ui/Field.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { LoadingScreen } from '../../components/ui/LoadingScreen.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { parentApi } from '../../services/parentApi.js';

const dateLabel = value => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No due date';
const durationLabel = minutes => { const total = Math.max(0, Number(minutes) || 0); const hours = Math.floor(total / 60); const remainder = total % 60; if (!hours) return `${remainder} min`; return `${hours} hr${hours === 1 ? '' : 's'}${remainder ? ` ${remainder} min` : ''}`; };
const initials = name => name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase();

export function ParentDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [available, setAvailable] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [studentId, setStudentId] = useState('');
  const [studentPin, setStudentPin] = useState('');
  const [newStudent, setNewStudent] = useState({ name: '', studentPin: '' });
  const [feedback, setFeedback] = useState({});
  const [aiDrafts, setAiDrafts] = useState({});
  const [detailsTarget, setDetailsTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteAssignmentTarget, setDeleteAssignmentTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [aiBusyId, setAiBusyId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [studentData, homeworkData, submissionData] = await Promise.all([parentApi.students(), parentApi.homework(), parentApi.submissions()]);
      setStudents(studentData.items);
      setAvailable(homeworkData.items);
      setSubmissions(submissionData.items);
      if (!studentId && studentData.items[0]) setStudentId(studentData.items[0].id);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function addStudent(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await parentApi.createStudent(newStudent);
      setStudents([data.item]);
      setStudentId(data.item.id);
      setNewStudent({ name: '', studentPin: '' });
      setMessage('Student profile created.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function openWorkspace(event) {
    event.preventDefault();
    if (!studentId || !studentPin) return;
    setBusy(true);
    setError('');
    try {
      await parentApi.openStudentWorkspace(studentId, studentPin);
      navigate('/student-dashboard');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function assign(item) {
    if (!studentId) return;
    setBusy(true);
    setError('');
    try {
      await parentApi.assign(item.homework.id, studentId);
      await load();
      setMessage('Homework assigned to the selected student.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function review(item) {
    setBusy(true);
    setError('');
    try {
      await parentApi.forward(item.submission.id, feedback[item.submission.id] || '');
      await load();
      setMessage('Submission forwarded to the teacher.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function improveFeedback(item) {
    const submissionId = item.submission.id;
    const original = (feedback[submissionId] || '').trim();
    if (!original) {
      setError('Write a short Parent message before using the AI assistant.');
      return;
    }
    setAiBusyId(submissionId);
    setError('');
    try {
      const result = await parentApi.rewriteFeedback(submissionId, original);
      setAiDrafts(current => ({ ...current, [submissionId]: { original, improved: result.answer, confirmed: false } }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setAiBusyId('');
    }
  }

  function acceptAiDraft(id) {
    setFeedback(current => ({ ...current, [id]: aiDrafts[id].improved }));
    setAiDrafts(current => ({ ...current, [id]: { ...current[id], confirmed: false } }));
  }

  function rejectAiDraft(id) {
    setAiDrafts(current => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  async function deleteSubmission() {
    const id = deleteTarget?.submission?.id;
    if (!id) return;
    setBusy(true);
    setError('');
    try {
      await parentApi.archiveSubmission(id);
      setDeleteTarget(null);
      await load();
      setMessage('Submission deleted.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteAssignment() {
    const id = deleteAssignmentTarget?.assignmentId;
    if (!id) return;
    setBusy(true);
    setError('');
    try {
      await parentApi.archiveAssignment(id);
      setDeleteAssignmentTarget(null);
      await load();
      setMessage('Homework assignment deleted.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingScreen message="Loading your family workspace…" />;

  const completedCount = submissions.filter(item => item.submission?.completed).length;
  const forwardedCount = submissions.filter(item => item.submission?.forwardedToTeacherAt).length;
  const pendingCount = Math.max(submissions.length - completedCount, 0);
  const selected = students.find(student => student.id === studentId);

  return <div className="parent-dashboard teacher-module-page">
    <PageHeader title={`Good morning, ${user.name.split(' ')[0]}.`} description="Keep up with your child's learning, assignments, and progress." action={<a className="button button--primary" href="#student-access"><Icon name="lock" size={16} />Open workspace</a>} />
    <Alert>{error}</Alert><Alert tone="success">{message}</Alert>
    <section className="dashboard-stats" aria-label="Family overview">
      <Stat icon="user" tone="violet" label="My student" value={students.length} detail="Private profile" />
      <Stat icon="book-open" tone="amber" label="Pending homework" value={pendingCount} detail="Still in progress" />
      <Stat icon="check" tone="green" label="Completed homework" value={completedCount} detail="Submitted by student" />
      <Stat icon="send" tone="blue" label="Forwarded work" value={forwardedCount} detail="Sent to teacher" />
    </section>

    <div className="parent-dashboard-grid">
      <section className="panel dashboard-section">
        <div className="section-heading"><div><h2>My student</h2><p className="teacher-section-intro">One secure Student profile belongs to this Parent account.</p></div></div>
        {selected ? <div className="student-card is-selected"><span className="student-card__avatar">{selected.name.slice(0, 1).toUpperCase()}</span><span className="student-card__body"><strong>{selected.name}</strong><small>Student profile · PIN protected</small><small>Homework and progress stay private to this family.</small></span><StatusBadge label="Connected" tone="success" /></div> : <EmptyState text="No Student profile has been created yet." />}
        <form id="student-access" className="student-access-form" onSubmit={openWorkspace}><strong>Open Student Dashboard</strong><p className="teacher-section-intro">Enter the Student PIN to start a secure 30-minute workspace session.</p><Field label="Student PIN" value={studentPin} onChange={event => setStudentPin(event.target.value)} required inputMode="numeric" minLength={4} maxLength={8} placeholder="4–8 digits" disabled={!selected || busy} /><Button type="submit" busy={busy} disabled={!selected}><Icon name="arrow" size={16} />Open Student Dashboard</Button></form>
      </section>
      <section className="panel dashboard-section">
        <div className="section-heading"><div><h2>Recent homework</h2><p className="teacher-section-intro">Assign available homework only to your linked Student.</p></div></div>
        {available.length ? available.slice(0, 5).map(item => <article className="homework-card" key={item.recipientId}><span className="homework-card__icon"><Icon name="book-open" size={18} /></span><div><strong>{item.homework.title}</strong><p>{item.homework.subject || 'Homework'} · Due {dateLabel(item.homework.dueDate)}</p></div>{item.assignmentId ? item.hasSubmission ? <small className="muted">History preserved</small> : <button className="text-button danger-text" type="button" onClick={() => setDeleteAssignmentTarget(item)} disabled={busy}><Icon name="trash" size={14} />Delete</button> : <Button variant="secondary" onClick={() => assign(item)} disabled={!selected || busy}>Assign to Student</Button>}</article>) : <EmptyState text="No homework has been sent by a teacher yet." />}
      </section>
    </div>

    <section className="panel dashboard-section parent-submissions-section">
      <div className="section-heading"><div><h2>Student submissions</h2><p className="teacher-section-intro">Review the Student's work and forward it to the Teacher.</p></div></div>
      {submissions.length ? submissions.map(item => <SubmissionCard key={item.assignmentId} item={item} feedback={feedback} setFeedback={setFeedback} setAiDrafts={setAiDrafts} aiDraft={aiDrafts[item.submission?.id]} aiBusyId={aiBusyId} busy={busy} onDetails={() => setDetailsTarget(item)} onImprove={() => improveFeedback(item)} onAcceptAi={acceptAiDraft} onRejectAi={rejectAiDraft} onConfirmAi={id => setAiDrafts(current => ({ ...current, [id]: { ...current[id], confirmed: !current[id].confirmed } }))} onForward={() => review(item)} onDelete={() => setDeleteTarget(item)} />) : <EmptyState text="No Student submissions yet." />}
    </section>

    <form className="panel dashboard-section add-child-form" onSubmit={addStudent}><div><strong>Create Student profile</strong><p className="teacher-section-intro">A Parent account can have exactly one Student.</p></div><Field label="Student name" value={newStudent.name} onChange={event => setNewStudent({ ...newStudent, name: event.target.value })} required maxLength={80} disabled={Boolean(selected) || busy} /><Field label="Student PIN" value={newStudent.studentPin} onChange={event => setNewStudent({ ...newStudent, studentPin: event.target.value })} required inputMode="numeric" minLength={4} maxLength={8} hint="Never displayed after setup." disabled={Boolean(selected) || busy} /><Button type="submit" busy={busy} disabled={Boolean(selected)}><Icon name="plus" size={16} />Create Student</Button></form>
    <SubmissionDetailsDialog item={detailsTarget} onClose={() => setDetailsTarget(null)} />
    <ConfirmDialog open={Boolean(deleteTarget)} title="Delete student submission" onCancel={() => setDeleteTarget(null)} onConfirm={deleteSubmission} busy={busy} error={error}>This removes the eligible submission from the active workflow while preserving its audit history.</ConfirmDialog>
    <ConfirmDialog open={Boolean(deleteAssignmentTarget)} title="Delete homework assignment" onCancel={() => setDeleteAssignmentTarget(null)} onConfirm={deleteAssignment} busy={busy} error={error}>This removes the Parent assignment. Assignments with submission history are protected.</ConfirmDialog>
  </div>;
}

function SubmissionCard({ item, feedback, setFeedback, setAiDrafts, aiDraft, aiBusyId, busy, onDetails, onImprove, onAcceptAi, onRejectAi, onConfirmAi, onForward, onDelete }) {
  const submission = item.submission;
  const forwarded = submission?.forwardingStatus === 'forwarded';
  return <article className="submission-card">
    <div className="submission-card__main">
      <header className="submission-card__header">
        <div className="submission-card__identity">
          <span className="submission-card__avatar">{initials(item.student.name)}</span>
          <div><strong>{item.student.name}</strong><p>{item.homework.title}</p>{submission && <small>Submitted {dateLabel(submission.submittedAt)}</small>}</div>
        </div>
        {submission && <div className="submission-card__header-actions"><button className="submission-action submission-action--details" type="button" onClick={onDetails}><Icon name="eye" size={14} />Details</button><button className="submission-action submission-action--delete" type="button" onClick={onDelete} disabled={busy} title="Archive submission while preserving its history"><Icon name="trash" size={14} />Delete</button></div>}
      </header>
      {submission ? <div className="submission-card__details">
        <div className="submission-detail"><p><strong>Student answers</strong><span>{submission.content}</span></p><p><strong>Student notes</strong><span>{submission.notes || 'No notes added.'}</span></p><p><strong>Time spent</strong><span>{durationLabel(submission.timeSpentMinutes)}</span></p></div>
        <div className="teacher-feedback-card"><div className="teacher-feedback-card__heading"><strong>Teacher Feedback</strong><StatusBadge label={submission.teacherReviewStatus === 'reviewed' ? 'Teacher Review Completed' : 'Waiting for Teacher Review'} tone={submission.teacherReviewStatus === 'reviewed' ? 'success' : 'warning'} /></div>{submission.teacherReviewStatus === 'reviewed' ? <><p><strong>Feedback:</strong> {submission.teacherFeedback || 'No written feedback provided.'}</p><small>Reviewed {submission.teacherReviewedAt ? dateLabel(submission.teacherReviewedAt) : 'recently'}</small></> : <p>Waiting for Teacher Review</p>}</div>
      </div> : <small className="submission-card__pending">Pending Student submission</small>}
    </div>
    {submission ? forwarded ? <div className="submission-card__action"><StatusBadge label="Forwarded to Teacher" tone="success" /><span className="muted">Forwarded submissions are preserved in history.</span></div> : <div className="submission-card__action"><StatusBadge label="Pending Parent review" tone="warning" /><textarea placeholder="Parent message for the Teacher (optional)" value={feedback[submission.id] || ''} onChange={event => setFeedback(current => ({ ...current, [submission.id]: event.target.value }))} maxLength={2000} />{aiDraft && <div className="ai-feedback-draft"><small>Original: {aiDraft.original}</small><label>Improved feedback<textarea value={aiDraft.improved} onChange={event => setAiDrafts(current => ({ ...current, [submission.id]: { ...current[submission.id], improved: event.target.value, confirmed: false } }))} /></label><div className="button-row"><Button variant="secondary" onClick={() => onAcceptAi(submission.id)}>Use improved version</Button><button className="text-button" type="button" onClick={() => onRejectAi(submission.id)}>Reject</button></div><label className="ai-confirmation"><input type="checkbox" checked={aiDraft.confirmed} onChange={() => onConfirmAi(submission.id)} /> I confirm this is the final feedback.</label></div>}<button className="parent-ai-feedback-button" type="button" onClick={onImprove} disabled={busy || Boolean(aiBusyId)} aria-busy={aiBusyId === submission.id || undefined}><Icon name="sparkles" size={15} />{aiBusyId === submission.id ? 'Improving…' : 'Improve with AI'}</button><Button variant="secondary" onClick={onForward} busy={busy} disabled={Boolean(aiDraft) && !aiDraft.confirmed}><Icon name="send" size={15} />Forward to Teacher</Button></div> : <StatusBadge label="Pending Student submission" tone="neutral" />}
  </article>;
}

function SubmissionDetailsDialog({ item, onClose }) {
  if (!item?.submission) return null;
  const { submission } = item;
  return <div className="submission-details-modal" role="dialog" aria-modal="true" aria-labelledby="submission-details-title"><button className="submission-details-modal__backdrop" type="button" onClick={onClose} aria-label="Close submission details" /><section className="submission-details-modal__panel"><div className="section-heading"><div><span className="teacher-assistant__eyebrow">Submission details</span><h2 id="submission-details-title">{item.student.name} · {item.homework.title}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Close details"><Icon name="close" size={18} /></button></div><p className="muted">Submitted {dateLabel(submission.submittedAt)} · {durationLabel(submission.timeSpentMinutes)}</p><div className="submission-detail"><p><strong>Student answers</strong><span>{submission.content}</span></p><p><strong>Student notes</strong><span>{submission.notes || 'No notes added.'}</span></p></div><div className="teacher-feedback-card"><div className="teacher-feedback-card__heading"><strong>Teacher Feedback</strong><StatusBadge label={submission.teacherReviewStatus === 'reviewed' ? 'Teacher Review Completed' : 'Waiting for Teacher Review'} tone={submission.teacherReviewStatus === 'reviewed' ? 'success' : 'warning'} /></div><p>{submission.teacherFeedback || 'No written feedback provided.'}</p></div><Button variant="secondary" onClick={onClose}>Close</Button></section></div>;
}

function Stat({ icon, tone, label, value, detail }) { return <article className="dashboard-stat"><span className={`dashboard-stat__icon dashboard-stat__icon--${tone}`}><Icon name={icon} size={18} /></span><div><small>{label}</small><strong>{value}</strong><span>{detail}</span></div></article>; }
function StatusBadge({ label, tone = 'neutral' }) { return <span className={`status-badge status-badge--${tone}`}><i />{label}</span>; }
function EmptyState({ text }) { return <div className="empty-state"><span><Icon name="book-open" size={22} /></span><p>{text}</p></div>; }
