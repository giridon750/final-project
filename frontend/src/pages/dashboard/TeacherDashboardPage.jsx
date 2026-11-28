import { useCallback } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { LoadingScreen } from '../../components/ui/LoadingScreen.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkApi } from '../../services/homeworkApi.js';

const dateLabel = value => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const initials = value => value.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase();

export function TeacherDashboardPage() {
  const { user } = useAuth();
  const load = useCallback(signal => Promise.all([homeworkApi.teacherDashboard(signal), homeworkApi.students(signal)]), []);
  const { data, loading, error, reload } = useAsyncData(load);
  if (loading) return <LoadingScreen />;
  const summary = data?.[0]?.summary;
  const students = data?.[1]?.items || [];
  const metrics = summary && [
    { label: 'Total homework', value: summary.totalCreatedHomework, detail: 'Created by you', icon: 'book', tone: 'violet' },
    { label: 'Total students', value: students.length, detail: 'Connected profiles', icon: 'users', tone: 'blue' },
    { label: 'Pending submissions', value: summary.pendingSubmissions, detail: 'Awaiting completion', icon: 'clipboard', tone: 'amber' },
    { label: 'Forwarded submissions', value: summary.submittedHomework, detail: 'Ready for review', icon: 'check', tone: 'green' },
  ];
  return <div className="teacher-dashboard-page"><PageHeader title={`Good morning, ${user.name.split(' ')[0]}.`} description="A focused view of your learning workflow." action={<Link className="button button--primary" to="/teacher/create-homework"><Icon name="plus" size={16} />Create homework</Link>} /><Alert>{error}</Alert>{error ? <Button onClick={reload}>Try again</Button> : <><section className="teacher-metric-grid" aria-label="Homework summary metrics">{metrics.map(item => <article className="teacher-metric-card" key={item.label}><span className={`teacher-metric-card__icon teacher-metric-card__icon--${item.tone}`}><Icon name={item.icon} size={19} /></span><div><span className="teacher-metric-card__label">{item.label}</span><strong>{item.value}</strong><small>{item.detail}</small></div></article>)}</section><section className="teacher-quick-actions" aria-label="Quick actions"><Link className="teacher-quick-action" to="/teacher/create-homework"><span><Icon name="plus" size={17} /></span><div><strong>Create homework</strong><small>Start a new assignment</small></div></Link><Link className="teacher-quick-action" to="/teacher/assign-homework"><span><Icon name="send" size={17} /></span><div><strong>Assign to students</strong><small>Choose one or more profiles</small></div></Link><Link className="teacher-quick-action" to="/teacher/submissions"><span><Icon name="clipboard" size={17} /></span><div><strong>Review submissions</strong><small>See Parent-forwarded work</small></div></Link></section><section className="panel teacher-dashboard-recent"><div className="section-heading"><div><h2>Recent homework</h2><p className="teacher-section-intro">The latest assignments from your account.</p></div><Link className="text-button" to="/teacher/homework">View all <Icon name="arrow" size={15} /></Link></div>{summary?.recentHomework?.length ? <div className="teacher-activity-list">{summary.recentHomework.map(item => <div className="teacher-activity-row" key={item.id}><span className="teacher-activity-icon teacher-activity-icon--violet"><Icon name="book" size={15} /></span><div><strong>{item.title}</strong><span>{item.subject || 'Homework'} · Due {dateLabel(item.dueDate)}</span></div><time>{item.submittedCount}/{item.assignedCount} forwarded</time></div>)}</div> : <div className="teacher-empty-state"><span><Icon name="book" size={25} /></span><h2>No homework yet</h2><p>Create your first assignment, then assign it to Student profiles.</p><Link className="button button--primary" to="/teacher/create-homework">Create homework</Link></div>}</section><section className="panel"><div className="section-heading"><div><h2>Student profiles</h2><p className="teacher-section-intro">Students and their connected Parents. PINs are private.</p></div><Link className="text-button" to="/teacher/assign-homework">Assign work <Icon name="arrow" size={15} /></Link></div>{students.length ? <div className="teacher-student-strip">{students.slice(0, 8).map(student => <div className="teacher-student-chip" key={student.id}><span className="teacher-student-chip__avatar">{initials(student.name)}</span><div><strong>{student.name}</strong><small>Parent: {student.parent?.name || 'Unlinked'}</small></div></div>)}</div> : <p className="muted">No linked Student profiles yet.</p>}</section></>}</div>;
}
