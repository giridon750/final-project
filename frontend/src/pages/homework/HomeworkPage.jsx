import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';

const homework = [
  {
    title: 'Algebra practice worksheet',
    subject: 'Mathematics',
    className: 'Grade 8 · Section A',
    assigned: '18 Mar 2024',
    due: '22 Mar 2024',
    submitted: 26,
    total: 32,
    status: 'Active',
  },
  {
    title: 'The water cycle project',
    subject: 'Science',
    className: 'Grade 7 · Section B',
    assigned: '15 Mar 2024',
    due: '25 Mar 2024',
    submitted: 18,
    total: 28,
    status: 'Active',
  },
  {
    title: 'Reading journal · Week 6',
    subject: 'English',
    className: 'Grade 8 · Section A',
    assigned: '11 Mar 2024',
    due: '18 Mar 2024',
    submitted: 32,
    total: 32,
    status: 'Completed',
  },
  {
    title: 'Map skills revision',
    subject: 'Social Studies',
    className: 'Grade 8 · Section B',
    assigned: '20 Mar 2024',
    due: '27 Mar 2024',
    submitted: 0,
    total: 30,
    status: 'Pending review',
  },
];

function Progress({ submitted, total }) {
  const percentage = total ? Math.round((submitted / total) * 100) : 0;
  return <div className="homework-progress">
    <div className="homework-progress__meta"><strong>{submitted}/{total}</strong><span>{percentage}%</span></div>
    <div className="homework-progress__track"><span style={{ width: `${percentage}%` }} /></div>
  </div>;
}

function StatusBadge({ status }) {
  const tone = status === 'Completed' ? 'complete' : status === 'Pending review' ? 'pending' : 'active';
  return <span className={`homework-status homework-status--${tone}`}><i />{status}</span>;
}

function HomeworkRow({ item }) {
  return <tr>
    <td><strong className="homework-title">{item.title}</strong><span className="homework-mobile-subtitle">{item.subject}</span></td>
    <td>{item.subject}</td>
    <td>{item.className}</td>
    <td>{item.assigned}</td>
    <td>{item.due}</td>
    <td><Progress submitted={item.submitted} total={item.total} /></td>
    <td><StatusBadge status={item.status} /></td>
    <td><button className="homework-action" type="button" aria-label={`Open actions for ${item.title}`}><Icon name="chevron" size={17} /></button></td>
  </tr>;
}

function HomeworkCard({ item }) {
  return <article className="homework-mobile-card">
    <div className="homework-mobile-card__top"><div><strong>{item.title}</strong><span>{item.subject} · {item.className}</span></div><StatusBadge status={item.status} /></div>
    <div className="homework-mobile-card__dates"><span><small>Assigned</small>{item.assigned}</span><span><small>Due date</small>{item.due}</span></div>
    <Progress submitted={item.submitted} total={item.total} />
    <button className="homework-mobile-card__action" type="button">View details <Icon name="arrow" size={15} /></button>
  </article>;
}

export function HomeworkPage() {
  const [query, setQuery] = useState('');
  const filteredHomework = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return homework;
    return homework.filter(item => [item.title, item.subject, item.className, item.status]
      .some(value => value.toLowerCase().includes(normalizedQuery)));
  }, [query]);
  const activeCount = homework.filter(item => item.status === 'Active').length;
  const awaitingReviewCount = homework.filter(item => item.status === 'Pending review').length;

  return <div className="teacher-homework-page">
    <PageHeader
      title="Homework"
      description="Create, organise, and keep track of class assignments."
      action={<Button><Icon name="plus" size={17} />Create Homework</Button>} />

    <section className="homework-summary-grid" aria-label="Homework summary">
      {[
        { label: 'Active', value: activeCount, detail: 'Currently assigned', tone: 'purple', icon: 'grid' },
        { label: 'Pending review', value: awaitingReviewCount, detail: 'Need your attention', tone: 'amber', icon: 'check' },
      ].map(item => <article className="homework-summary-card" key={item.label}>
        <div className={`homework-summary-card__icon homework-summary-card__icon--${item.tone}`}><Icon name={item.icon} size={19} /></div>
        <div><span>{item.label}</span><strong>{item.value}</strong><small>{item.detail}</small></div>
      </article>)}
    </section>

    <section className="panel homework-workspace">
      <div className="homework-toolbar">
        <label className="homework-search">
          <span className="sr-only">Search homework</span>
          <input type="search" placeholder="Search by title, class, or subject" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <span className="homework-results">{activeCount} active <span aria-hidden="true">·</span> {awaitingReviewCount} pending review</span>
      </div>

      {filteredHomework.length === 0 ? <div className="homework-empty-state">
        <span className="homework-empty-state__icon"><Icon name="layers" size={28} /></span>
        <h2>{query ? 'No matching homework' : 'No homework yet'}</h2>
        <p>{query ? 'Try a different title, class, or subject.' : 'Assignments you create for your classes will appear here.'}</p>
        {!query && <Button><Icon name="plus" size={17} />Create Homework</Button>}
      </div> : <>
        <div className="homework-table-wrap">
          <table className="homework-table">
            <thead><tr><th>Homework title</th><th>Subject</th><th>Class</th><th>Assigned date</th><th>Due date</th><th>Submission progress</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{filteredHomework.map(item => <HomeworkRow item={item} key={item.title} />)}</tbody>
          </table>
        </div>
        <div className="homework-mobile-list">{filteredHomework.map(item => <HomeworkCard item={item} key={item.title} />)}</div>
        <div className="homework-footer"><span>Showing {filteredHomework.length} homework assignments</span></div>
      </>}
    </section>
  </div>;
}
import { useMemo, useState } from 'react';
