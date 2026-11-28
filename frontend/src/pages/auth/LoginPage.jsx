import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { Field } from '../../components/ui/Field.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Icon } from '../../components/ui/Icon.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError('');
  }
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    // try {
    //   await login(form);
    //   const from = location.state?.from;
    //   navigate(typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/dashboard', { replace: true });
    // } catch (err) {
    //   setError(err.message);
    // } finally {
    //   setBusy(false);
    // }




    try {
  const loggedInUser = await login(form);

  if (loggedInUser.role === 'student') {
    navigate('/dashboard', { replace: true });
  } 
  else if (loggedInUser.role === 'parent') {
    navigate('/parent-dashboard', { replace: true });
  } 
  else if (loggedInUser.role === 'teacher') {
    navigate('/teacher-dashboard', { replace: true });
  }

} catch (err) {
  setError(err.message);
}
finally {
      setBusy(false);
     }
  }

  return <section className="auth-form-card auth-form-card--login" aria-labelledby="login-title">
    <div className="auth-form-card__mark"><Icon name="user" size={20} /></div>
    <p className="auth-form-card__kicker">YOUR SCHOOL, CONNECTED</p>
    <h2 id="login-title">Welcome back</h2>
    <p className="auth-form-card__intro">Sign in to continue to your account.</p>

    {location.state?.registered && <Alert tone="success" className="auth-message">Account created successfully. You can now sign in.</Alert>}
    {error && <Alert className="auth-message">{error}</Alert>}

    <form className="auth-form" onSubmit={submit}>
      <div className="auth-input-wrap">
        <span className="auth-input-wrap__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg></span>
        <Field label="Email address" name="email" type="email" autoComplete="email" required value={form.email} onChange={change} disabled={busy} placeholder="you@school.edu" />
      </div>
      <div className="auth-password-field">
        <span className="auth-input-wrap__icon"><Icon name="lock" size={17} /></span>
        <Field label="Password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required value={form.password} onChange={change} disabled={busy} placeholder="Enter your password" />
        <button className="auth-password-toggle" type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
          <Icon name={show ? 'eye-off' : 'eye'} size={18} />
        </button>
      </div>
      <Button type="submit" busy={busy} className="auth-submit">
        Sign in securely <Icon name="arrow" size={18} />
      </Button>
    </form>

    <div className="auth-form-card__switch">New to Smart School Connect? <Link to="/register">Create an account <Icon name="arrow" size={14} /></Link></div>
    <div className="auth-trust"><Icon name="lock" size={14} /><span>Your information is protected and encrypted.</span></div>
  </section>;
}
