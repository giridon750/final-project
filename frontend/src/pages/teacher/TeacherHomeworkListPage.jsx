import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { LoadingScreen } from '../../components/ui/LoadingScreen.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkApi } from '../../services/homeworkApi.js';

const dateLabel = value => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
function Status({ value }) { return <span className={`teacher-list-status teacher-list-status--${value}`}><i />{value}</span>; }

export function TeacherHomeworkListPage() {
  const { data, loading, error, reload } = useAsyncData(homeworkApi.teacherHomework);
  const [query, setQuery] = useState('');
  const [actionError, setActionError] = useState('');
  const items = data?.items || [];
  const filtered = useMemo(() => items.filter(item => [item.title, item.subject, item.status].some(value => value.toLowerCase().includes(query.trim().toLowerCase()))), [items, query]);
  async function editTitle(item) {
    const title = window.prompt('Edit homework title', item.title);
    if (title === null || title.trim() === item.title) return;
    if (!window.confirm(`Update homework “${item.title}” to “${title.trim()}”?`)) return;
    setActionError('');
    try { await homeworkApi.updateHomework(item.id, { title: title.trim() }); await reload(); } catch (requestError) { setActionError(requestError.message); }
  }
  async function archive(item) {
    if (!window.confirm(`Archive homework “${item.title}”? It will be preserved but removed from active lists.`)) return;
    setActionError('');
    try { await homeworkApi.archiveHomework(item.id); await reload(); } catch (requestError) { setActionError(requestError.message); }
  }
  if (loading) return <LoadingScreen />;
  return <div className="teacher-module-page"><PageHeader title="Homework list" description="View homework you created and its real assignment progress." action={<Link className="button button--primary" to="/teacher/create-homework"><Icon name="plus" size={16} />Create homework</Link>} /><Alert>{error || actionError}</Alert>{error ? <Button onClick={reload}>Try again</Button> : <><section className="teacher-list-summary"><div><span>{items.length}</span><small>Total homework</small></div><div><span>{items.filter(item => item.status === 'active').length}</span><small>Active</small></div><div><span>{items.reduce((total, item) => total + item.pendingSubmissionCount, 0)}</span><small>Pending submissions</small></div></section><section className="panel teacher-list-panel"><div className="teacher-list-toolbar"><label className="teacher-list-search"><Icon name="grid" size={16} /><span className="sr-only">Search assignments</span><input type="search" placeholder="Search assignments" value={query} onChange={event => setQuery(event.target.value)} /></label><span className="teacher-list-count">{filtered.length} homework items</span></div>{filtered.length ? <div className="teacher-assignment-table-wrap"><table className="teacher-assignment-table"><thead><tr><th>Homework</th><th>Created</th><th>Due date</th><th>Submissions</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filtered.map(item => <tr key={item.id}><td><strong>{item.title}</strong><span>{item.subject || 'No subject'}</span></td><td>{dateLabel(item.createdAt)}</td><td>{dateLabel(item.dueDate)}</td><td><strong>{item.submittedCount}/{item.assignedCount}</strong><div className="teacher-mini-progress"><span style={{ width: `${item.assignedCount ? Math.round((item.submittedCount / item.assignedCount) * 100) : 0}%` }} /></div></td><td><Status value={item.status} /></td><td><div className="teacher-row-actions"><button className="teacher-row-action" type="button" onClick={() => editTitle(item)} aria-label={`Edit ${item.title}`}><Icon name="edit" size={15} /></button><button className="teacher-row-action" type="button" onClick={() => archive(item)} aria-label={`Archive ${item.title}`}><Icon name="trash" size={15} /></button><Link className="teacher-row-action" to="/teacher/submissions" aria-label={`Review ${item.title}`}><Icon name="arrow" size={16} /></Link></div></td></tr>)}</tbody></table></div> : <div className="teacher-empty-state"><span><Icon name="book" size={25} /></span><h2>{query ? 'No homework found' : 'No homework yet'}</h2><p>{query ? 'Try a different search term.' : 'Create your first homework, then assign it to selected students.'}</p>{!query && <Link className="button button--primary" to="/teacher/create-homework">Create homework</Link>}</div>}</section></>}</div>;
}
