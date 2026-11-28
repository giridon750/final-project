import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { LoadingScreen } from '../../components/ui/LoadingScreen.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkApi } from '../../services/homeworkApi.js';

const initials = name => name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase();

export function TeacherAssignHomeworkPage() {
  const loadAssignmentData = useCallback(signal => Promise.all([homeworkApi.teacherHomework(signal), homeworkApi.students(signal)]), []);
  const { data, loading, error, reload } = useAsyncData(loadAssignmentData);
  const [homeworkId, setHomeworkId] = useState('');
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);
  const homework = data?.[0]?.items || [];
  const students = data?.[1]?.items || [];
  useEffect(() => { if (!homeworkId && homework[0]) setHomeworkId(homework[0].id); }, [homework, homeworkId]);
  if (loading) return <LoadingScreen />;
  if (error) return <div className="teacher-module-page"><PageHeader title="Assign homework" /><Alert>{error}</Alert><Button onClick={reload}>Try again</Button></div>;
  const allSelected = selected.length === students.length && students.length > 0;
  async function assign() {
    if (!homeworkId || !selected.length) return;
    setBusy(true); setSubmitError(''); setMessage('');
    try {
      const { result } = await homeworkApi.assign(homeworkId, selected);
      setMessage(`${result.assignedCount} student${result.assignedCount === 1 ? '' : 's'} assigned${result.skippedCount ? `; ${result.skippedCount} already had this homework.` : '.'}`);
      setSelected([]);
    } catch (requestError) { setSubmitError(requestError.message); } finally { setBusy(false); }
  }
  return <div className="teacher-module-page"><PageHeader title="Assign homework" description="Choose existing homework and assign it to registered Student profiles. Their Parents receive it automatically." action={<Link className="button button--secondary" to="/teacher/create-homework"><Icon name="plus" size={16} />Create homework</Link>} />{!homework.length ? <section className="panel teacher-empty-state"><span><Icon name="book" size={25} /></span><h2>No homework to assign</h2><p>Create homework before selecting students.</p><Link className="button button--primary" to="/teacher/create-homework">Create homework</Link></section> : <section className="panel teacher-assign-card"><Alert>{submitError}</Alert><Alert tone="success">{message}</Alert><div className="teacher-module-step"><span>1</span><div><h2>Choose homework</h2><p>Select homework you created.</p></div></div><select className="teacher-select" aria-label="Choose homework" value={homeworkId} onChange={event => { setHomeworkId(event.target.value); setMessage(''); }} disabled={busy}>{homework.map(item => <option value={item.id} key={item.id}>{item.title}{item.subject ? ` — ${item.subject}` : ''}</option>)}</select><div className="teacher-module-step teacher-module-step--students"><span>2</span><div><h2>Select students</h2><p>{selected.length} of {students.length} students selected</p></div><button type="button" className="text-button" onClick={() => setSelected(allSelected ? [] : students.map(student => student.id))}>{allSelected ? 'Clear all' : 'Select all'}</button></div>{students.length ? <div className="teacher-student-grid">{students.map(student => <label className={`teacher-student-option ${selected.includes(student.id) ? 'is-selected' : ''}`} key={student.id}><input type="checkbox" checked={selected.includes(student.id)} onChange={() => setSelected(current => current.includes(student.id) ? current.filter(id => id !== student.id) : [...current, student.id])} disabled={busy} /><span className="teacher-student-avatar">{initials(student.name)}</span><span><strong>{student.name}</strong><small>Parent: {student.parent?.name || 'Unlinked'}</small></span><Icon name="check" size={15} /></label>)}</div> : <div className="teacher-empty-state"><span><Icon name="users" size={25} /></span><h2>No student profiles yet</h2><p>Students appear after Parents create their profiles.</p></div>}<div className="teacher-assign-footer"><div><strong>{selected.length} students selected</strong><span>The backend derives each selected Student's Parent.</span></div><Button onClick={assign} busy={busy} disabled={!selected.length || !homeworkId}><Icon name="send" size={16} />Assign to students</Button></div></section>}</div>;
}
