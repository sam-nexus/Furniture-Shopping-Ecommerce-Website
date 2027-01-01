import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { supabase } from '../lib/supabase';

const field = 'mt-1 block min-h-11 w-full rounded-lg border border-line px-3';

export default function Login() {
  const { user } = useAuth();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/account" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    const { data, error } =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    if (error) setMessage(error.message);
    else if (mode === 'signup' && !data.session) setMessage('Check your email to confirm your account.');
    setBusy(false);
  };

  const reset = async () => {
    if (!email) return setMessage('Enter your email first.');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/account`,
    });
    setMessage(error ? error.message : 'If that account exists, a reset link is on its way.');
  };

  return (
    <main className="mx-auto my-10 max-w-md rounded-2xl bg-card p-6 sm:p-8">
      <h1 className="text-3xl font-bold">{mode === 'signin' ? 'Sign in' : 'Create account'}</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">Email
          <input className={field} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">Password
          <input className={field} type="password" minLength={8} required value={password}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button disabled={busy} className="min-h-11 w-full rounded-lg bg-brand font-bold text-white dark:bg-tan dark:text-brand">
          {busy ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Sign up'}
        </button>
      </form>
      {message && <p role="status" className="mt-4">{message}</p>}
      <div className="mt-4 flex justify-between underline">
        <button className="min-h-11" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
          {mode === 'signin' ? 'Create account' : 'I have an account'}
        </button>
        {mode === 'signin' && <button className="min-h-11" onClick={reset}>Forgot password?</button>}
      </div>
    </main>
  );
}