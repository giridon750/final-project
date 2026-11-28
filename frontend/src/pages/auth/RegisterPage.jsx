import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { authApi } from '../../services/authApi.js';
import { Field } from '../../components/ui/Field.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Icon } from '../../components/ui/Icon.jsx';

const roles = [
  {
    id: 'teacher',
    title: 'Teacher',
    description: 'Guide learning and inspire futures.',
    icon: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /><path d="M8 6h8M8 10h8" /></>
  },
  {
    id: 'parent',
    title: 'Parent',
    description: 'Support every step of the journey.',
    icon: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>
  }
];

function RoleIcon({ children }) {
  return <svg className="register-role__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}

export function RegisterPage() {


  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmation: ''
  });
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState('parent');

  const [error, setError] = useState('');
  
  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError('');
  }
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmation) {
      setError('Passwords do not match.');
      return;
    }
    if (new TextEncoder().encode(form.password).length > 72) {
      setError('Password must be at most 72 UTF-8 bytes.');
      return;
    }
    setBusy(true);
    try {
      await authApi.register({
        name: form.name,
        email: form.email,
        password: form.password,
        role:role
      });
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return <section className="auth-form-card auth-form-card--register" aria-labelledby="register-title">
    <div className="auth-form-card__mark"><Icon name="user" size={20} /></div>
    <p className="auth-form-card__kicker">A PLACE IN YOUR COMMUNITY</p>
    <h2 id="register-title">Create your account</h2>
    <p className="auth-form-card__intro">A few details to get your school journey started.</p>

    {error && <Alert className="mb-6">{error}</Alert>}
    <form className="auth-form auth-form--register" onSubmit={submit}>
      <fieldset className="register-role">
        <legend>Select Your Role</legend>
        <div className="register-role__options">
          {roles.map(item => <button
            className={`register-role__card${role === item.id ? ' is-selected' : ''}`}
            key={item.id}
            type="button"
            aria-pressed={role === item.id}
            onClick={() => setRole(item.id)}
            disabled={busy}>
            <span className="register-role__icon"><RoleIcon>{item.icon}</RoleIcon></span>
            <span className="register-role__copy"><strong>{item.title}</strong><small>{item.description}</small></span>
            <span className="register-role__check"><Icon name="check" size={13} /></span>
          </button>)}
        </div>
      </fieldset>
      <div className="auth-input-wrap">
        <span className="auth-input-wrap__icon"><Icon name="user" size={17} /></span>
        <Field label="Full name" name="name" autoComplete="name" required minLength={2} maxLength={80} value={form.name} onChange={change} disabled={busy} placeholder="Your full name" />
      </div>
      <div className="auth-input-wrap">
        <span className="auth-input-wrap__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg></span>
        <Field label="Email address" name="email" type="email" autoComplete="email" required value={form.email} onChange={change} disabled={busy} placeholder="you@school.edu" />
      </div>
      <div className="auth-input-wrap">
        <span className="auth-input-wrap__icon"><Icon name="lock" size={17} /></span>
        <Field label="Password" name="password" type="password" autoComplete="new-password" required minLength={12} value={form.password} onChange={change} hint="Use at least 12 characters." disabled={busy} placeholder="At least 12 characters" />
      </div>
      <div className="auth-input-wrap">
        <span className="auth-input-wrap__icon"><Icon name="check" size={17} /></span>
        <Field label="Confirm password" name="confirmation" type="password" autoComplete="new-password" required value={form.confirmation} onChange={change} disabled={busy} placeholder="Re-enter your password" />
      </div>

      <Button
        type="submit"
        busy={busy}
        className="auth-submit">
        Create account <Icon name="arrow" size={18} />
      </Button>
    </form>

    <div className="auth-form-card__switch">Already have an account? <Link to="/login">Sign in <Icon name="arrow" size={14} /></Link></div>
    <div className="auth-trust"><Icon name="lock" size={14} /><span>Your information is protected and encrypted.</span></div>
  </section>;
}

