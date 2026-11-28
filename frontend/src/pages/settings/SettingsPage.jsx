import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../hooks/useTheme.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Field } from '../../components/ui/Field.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Icon } from '../../components/ui/Icon.jsx';

function AppearancePreferences() {
  const { mode, changeMode } = useTheme();
  return <section className="panel">
    <h2>Appearance</h2>
    <p className="muted">Saved in this browser. No account data is stored here.</p>
    <div
      className="theme-options"
      role="group"
      aria-label="Choose appearance">
      {['light', 'dark', 'system'].map(value => <button
        key={value}
        className={`theme-option ${mode === value ? 'selected' : ''}`}
        aria-pressed={mode === value}
        onClick={() => changeMode(value)}>
        <span className={`theme-preview theme-preview--${value}`}>
          <i />
          <i />
          <i />
        </span>
        <span>
          {value[0].toUpperCase() + value.slice(1)}
          {mode === value && <Icon name="check" size={17} />}
        </span>
      </button>)}
    </div>
    <p className="muted settings-note">Change brand colors in <code>frontend/src/styles/theme.css</code>. Rename the application in <code>frontend/.env</code>.</p>
  </section>;
}

function TeacherProfileSettings() {
  const { user, updateProfile, changePassword } = useAuth();
  const [name, setName] = useState(user.name);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmation: '' });
  const [profileBusy, setProfileBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  useEffect(() => {
    setName(user.name);
  }, [user.name]);

  async function submitProfile(event) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileError('');
    setProfileMessage('');
    try {
      await updateProfile({ name });
      setProfileMessage('Profile updated successfully.');
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setProfileBusy(false);
    }
  }

  function changePasswordField(event) {
    setPasswordForm({ ...passwordForm, [event.target.name]: event.target.value });
    setPasswordError('');
    setPasswordMessage('');
  }

  async function submitPassword(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordMessage('');
    if (passwordForm.newPassword !== passwordForm.confirmation) {
      setPasswordError('New password and confirmation must match.');
      return;
    }
    setPasswordBusy(true);
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmation: '' });
      setPasswordMessage('Password changed successfully.');
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setPasswordBusy(false);
    }
  }

  return <>
    <PageHeader title="Teacher settings" description="Manage your teacher profile, password, and workspace preferences." />
    <div className="settings-stack">
      <section className="panel form-panel">
        <h2>Teacher profile</h2>
        <p className="muted">Your personal information is stored securely in MongoDB.</p>
        <Alert>{profileError}</Alert>
        <Alert tone="success">{profileMessage}</Alert>
        <form className="form-stack" onSubmit={submitProfile}>
          <Field
            label="Full name"
            value={name}
            onChange={event => setName(event.target.value)}
            required
            minLength={2}
            maxLength={80}
            disabled={profileBusy} />
          <Field
            label="Email address"
            value={user.email}
            type="email"
            readOnly
            hint="Email changes are not included in this application." />
          <div>
            <Button type="submit" busy={profileBusy} disabled={name.trim() === user.name}>Update profile</Button>
          </div>
        </form>
      </section>

      <section className="panel form-panel">
        <h2>Change password</h2>
        <p className="muted">Use a strong password of at least 12 characters.</p>
        <Alert>{passwordError}</Alert>
        <Alert tone="success">{passwordMessage}</Alert>
        <form className="form-stack" onSubmit={submitPassword}>
          <Field
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={passwordForm.currentPassword}
            onChange={changePasswordField}
            required
            disabled={passwordBusy} />
          <Field
            label="New password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            value={passwordForm.newPassword}
            onChange={changePasswordField}
            required
            minLength={12}
            maxLength={72}
            hint="At least 12 characters, maximum 72 UTF-8 bytes."
            disabled={passwordBusy} />
          <Field
            label="Confirm new password"
            name="confirmation"
            type="password"
            autoComplete="new-password"
            value={passwordForm.confirmation}
            onChange={changePasswordField}
            required
            disabled={passwordBusy} />
          <div>
            <Button type="submit" busy={passwordBusy}>Change password</Button>
          </div>
        </form>
      </section>

      <AppearancePreferences />
    </div>
  </>;
}

export function SettingsPage() {
  const { user } = useAuth();
  return user.role === 'teacher'
    ? <TeacherProfileSettings />
    : <>
      <PageHeader title="Settings" description="Make this workspace comfortable for you." />
      <AppearancePreferences />
    </>;
}
