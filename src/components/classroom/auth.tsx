import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Check, GraduationCap, KeyRound, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { demoLogin } from '@/lib/learning';
import { Brand } from './classroom';

type Mode = 'sign-in' | 'recovery' | 'reset';

export function AuthPage({ reset }: { reset: boolean }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>(reset ? 'reset' : 'sign-in');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (reset) { setMode('reset'); return; }
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: '/dashboard', replace: true });
    });
  }, [navigate, reset]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setError(''); setMessage('');
    const result = await supabase.auth.signInWithPassword({ email: String(form.get('email')), password: String(form.get('password')) });
    if (result.error) { setError(result.error.message); setBusy(false); return; }
    await navigate({ to: '/dashboard', replace: true });
  }

  async function demoSignIn(role: 'teacher' | 'student') {
    setBusy(true); setError(''); setMessage('');
    const result = await supabase.auth.signInWithPassword({ email: demoLogin[role], password: demoLogin.password });
    if (result.error) { setError(result.error.message); setBusy(false); return; }
    await navigate({ to: '/dashboard', replace: true });
  }

  async function recover(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth?reset=1` });
    if (result.error) setError(result.error.message);
    else setMessage('If that account exists, a secure password reset link has been sent.');
    setBusy(false);
  }

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password'));
    if (password !== String(form.get('confirm'))) { setError('The passwords do not match.'); return; }
    setBusy(true); setError('');
    const result = await supabase.auth.updateUser({ password });
    if (result.error) { setError(result.error.message); setBusy(false); return; }
    await navigate({ to: '/dashboard', replace: true });
  }

  return (
    <div className="auth-page">
      <aside className="auth-art">
        <Link to="/" className="auth-back"><ArrowLeft /> Back to Smart Classroom.AI</Link>
        <span className="eyebrow">A PLACE FOR EVERY LEARNER</span>
        <h1>Small steps. Visible progress. Brighter futures.</h1>
        <p>One secure space for thoughtful assessments, personalised practice, and the progress that happens in between.</p>
        <div className="auth-benefits"><span><Check /> Topic-wise learning insights</span><span><Check /> Teacher-approved next steps</span><span><Check /> Private student progress</span></div>
        <div className="auth-sdg"><strong>4</strong><div><b>QUALITY EDUCATION</b><small>Aligned with UN Sustainable Development Goal 4</small></div></div>
      </aside>
      <main className="auth-content">
        <div className="auth-form">
          <Link to="/" aria-label="Smart Classroom.AI home"><Brand /></Link>
          {mode === 'sign-in' && <>
            <h1>Welcome back</h1><p>Sign in to continue your teaching or learning journey.</p>
            <form className="form-grid" onSubmit={signIn}>
              <label>Email address<input className="field" type="email" name="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@school.edu" /></label>
              <label>Password<input className="field" type="password" name="password" required autoComplete="current-password" placeholder="Your password" /></label>
              <Button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}<ArrowRight /></Button>
            </form>
            <Button variant="link" className="mt-3 h-auto p-0 text-xs" onClick={() => { setMode('recovery'); setError(''); setMessage(''); }}>Forgot your password?</Button>
            <div className="auth-divider">OR EXPLORE WITH FICTIONAL DATA</div>
            <div className="demo-buttons"><Button variant="outline" disabled={busy} onClick={() => void demoSignIn('teacher')}><GraduationCap />Teacher demo</Button><Button variant="outline" disabled={busy} onClick={() => void demoSignIn('student')}><KeyRound />Student demo</Button></div>
            <p className="form-hint mt-3">Demonstration accounts contain fictional learners and saved example progress.</p>
          </>}
          {mode === 'recovery' && <>
            <h1>Reset your password</h1><p>Enter your account email and we’ll send a secure recovery link.</p>
            <form className="form-grid" onSubmit={recover}><label>Email address<input className="field" type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@school.edu" /></label><Button disabled={busy} type="submit">{busy ? 'Sending…' : 'Send recovery link'}<ArrowRight /></Button></form>
            <Button variant="link" className="mt-4 p-0" onClick={() => { setMode('sign-in'); setError(''); setMessage(''); }}>Back to sign in</Button>
          </>}
          {mode === 'reset' && <>
            <h1>Choose a new password</h1><p>Use at least 10 characters. You’ll go straight to your classroom after saving.</p>
            <form className="form-grid" onSubmit={updatePassword}><label>New password<input className="field" name="password" type="password" minLength={10} required autoComplete="new-password" /></label><label>Confirm new password<input className="field" name="confirm" type="password" minLength={10} required autoComplete="new-password" /></label><Button disabled={busy} type="submit">{busy ? 'Saving…' : 'Save new password'}<ArrowRight /></Button></form>
          </>}
          {error && <p className="error-text" role="alert">{error}</p>}
          {message && <p className="success-message" role="status">{message}</p>}
          <div className="auth-security"><ShieldCheck /><span>Your password is managed securely and is never stored in the classroom as plain text.</span></div>
        </div>
      </main>
    </div>
  );
}
