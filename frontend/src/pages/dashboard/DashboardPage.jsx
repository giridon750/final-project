import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { LoadingScreen } from '../../components/ui/LoadingScreen.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkApi } from '../../services/homeworkApi.js';

const dateLabel = value => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

function StudentDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsyncData(homeworkApi.studentAssignments);
  const [form, setForm] = useState({});
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');
  const items = data?.items || [];
  async function submit(item) {
    const current = form[item.id] || {};
    if (!current.content?.trim()) { setActionError('Write your answer before submitting.'); return; }
    setBusyId(item.id); setActionError('');
    try { await homeworkApi.submit(item.id, { content: current.content.trim(), notes: current.notes || '', timeSpentMinutes: Number(current.minutes || 0) }); setForm(state => ({ ...state, [item.id]: {} })); await reload(); }
    catch (requestError) { setActionError(requestError.message); } finally { setBusyId(''); }
  }
  if (loading) return <LoadingScreen message="Opening your homework…" />;
  const pending = items.filter(item => !item.submission).length;
  return <div className="student-homework-dashboard">
    <PageHeader title={`Hi, ${user.name.split(' ')[0]}!`} description={`${pending} task${pending === 1 ? '' : 's'} waiting for you. Take your time and do your best.`} />
    <Alert>{error || actionError}</Alert>
    {error ? <Button onClick={reload}>Try again</Button> : <section className="panel teacher-review-panel">{items.length ? <div className="teacher-review-list">{items.map(item => <article className="student-homework-row" key={item.id}><div><span className="teacher-subject-icon teacher-subject-icon--violet"><Icon name="book" size={17} /></span><div><strong>{item.homework.title}</strong><p>{item.homework.subject || 'Homework'} · Due {dateLabel(item.homework.dueDate)}</p><p className="student-homework-description">{item.homework.description}</p></div></div>{item.submission ? <div className="student-submission-status"><span className="teacher-list-status teacher-list-status--reviewed"><i />Completed</span><p>Submitted {dateLabel(item.submission.submittedAt)}</p>{item.submission.notes && <p>Notes: {item.submission.notes}</p>}{item.submission.teacherFeedback && <p><strong>Teacher feedback:</strong> {item.submission.teacherFeedback}</p>}</div> : <div className="student-submit-form"><label className="sr-only" htmlFor={`submission-${item.id}`}>Answer for {item.homework.title}</label><textarea id={`submission-${item.id}`} value={form[item.id]?.content || ''} onChange={event => setForm(state => ({ ...state, [item.id]: { ...state[item.id], content: event.target.value } }))} placeholder="Write your answer or what you learned" maxLength={5000} /><textarea value={form[item.id]?.notes || ''} onChange={event => setForm(state => ({ ...state, [item.id]: { ...state[item.id], notes: event.target.value } }))} placeholder="Notes (optional)" maxLength={2000} /><input className="student-minutes-input" type="number" min="0" max="1440" value={form[item.id]?.minutes || ''} onChange={event => setForm(state => ({ ...state, [item.id]: { ...state[item.id], minutes: event.target.value } }))} placeholder="Time spent in minutes" /><Button busy={busyId === item.id} onClick={() => submit(item)}><Icon name="send" size={16} />Submit work</Button></div>}</article>)}</div> : <div className="teacher-empty-state"><span><Icon name="book" size={25} /></span><h2>Nothing assigned yet</h2><p>Your homework will appear here when your Parent assigns it.</p><Link className="button button--secondary" to="/profile">View my profile</Link></div>}</section>}
  </div>;
}

export function DashboardPage() {
  const { user } = useAuth();
  return user.role === 'student' ? <StudentDashboard /> : <div><PageHeader title={`Hello, ${user.name.split(' ')[0]}.`} description="Your Smart School Connect workspace." /><section className="panel"><h2>Your account</h2><p className="muted">Use the workspace navigation to continue.</p><Link className="text-link" to="/profile">Manage profile <Icon name="arrow" size={16} /></Link></section></div>;
}
