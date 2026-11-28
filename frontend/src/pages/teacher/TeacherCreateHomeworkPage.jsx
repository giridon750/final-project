import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Field } from '../../components/ui/Field.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { homeworkApi } from '../../services/homeworkApi.js';

export function TeacherCreateHomeworkPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', subject: '', dueDate: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
    setError(''); setMessage('');
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.dueDate) {
      setError('Complete the title, description, and due date before saving.');
      return;
    }
    setBusy(true); setError(''); setMessage('');
    try {
      await homeworkApi.createHomework(form);
      setMessage('Homework saved. You can now select students and assign it.');
      setForm({ title: '', description: '', subject: '', dueDate: '' });
    } catch (requestError) {
      setError(requestError.message);
    } finally { setBusy(false); }
  }

  return <div className="teacher-module-page">
    <PageHeader title="Create homework" description="Prepare a clear assignment for one of your classes." action={<Link className="button button--secondary" to="/teacher/homework"><Icon name="book" size={16} />Homework list</Link>} />
    <div className="teacher-form-layout"><section className="panel teacher-form-card"><div className="teacher-form-kicker"><span><Icon name="book" size={16} /></span><small>New assignment</small></div><h2>Assignment details</h2><p className="teacher-form-help">Homework is saved first. Assign it to selected students in the next step.</p><Alert>{error}</Alert><Alert tone="success">{message}</Alert><form className="form-stack" onSubmit={submit}><Field label="Homework title" name="title" placeholder="e.g. Algebra practice worksheet" value={form.title} onChange={update} maxLength={100} required disabled={busy} /><Field label="Subject (optional)" name="subject" placeholder="e.g. Mathematics" value={form.subject} onChange={update} maxLength={100} disabled={busy} /><Field label="Description" name="description" placeholder="Add instructions, context, or submission guidance…" value={form.description} onChange={update} multiline rows={6} maxLength={5000} required disabled={busy} /><Field label="Due date" name="dueDate" type="date" value={form.dueDate} onChange={update} required disabled={busy} /><div className="teacher-form-actions"><Link className="button button--ghost" to="/teacher-dashboard">Cancel</Link><Button type="submit" busy={busy}><Icon name="check" size={16} />Save homework</Button></div></form>{message && <Button variant="secondary" className="teacher-continue-button" onClick={() => navigate('/teacher/assign-homework')}><Icon name="send" size={16} />Assign homework</Button>}</section><aside className="teacher-form-aside"><div className="teacher-tip-card"><span className="teacher-tip-icon"><Icon name="layers" size={18} /></span><h3>Create before assigning</h3><p>Saving a homework does not share it with students. Assignment is a separate, teacher-controlled step.</p></div></aside></div>
  </div>;
}
