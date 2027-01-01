import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { supabase } from '../lib/supabase';
import AdminLink from '../components/AdminLink';

const field = 'mt-1 block min-h-11 w-full rounded-[10px] border border-line bg-card px-3';

export default function Account() {
  const { session, user, recovery } = useAuth();
  const [message, setMessage] = useState('');

  if (session === undefined) return <main className="p-10">Loading...</main>;
  if (!user) return <Navigate to="/login" replace />;

  const changePassword = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const { current, password } = Object.fromEntries(new FormData(form));

    if (!recovery) {
      const check = await supabase.auth.signInWithPassword({ email: user.email, password: current });
      if (check.error) return setMessage('Current password is incorrect.');
    }
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(error ? error.message : 'Password updated.');
    if (!error) form.reset();
  };

  return (
    <main className="mx-auto my-10 max-w-md rounded-2xl bg-card p-6 sm:p-8">
      <h1 className="text-3xl font-bold">My account</h1>
      <p className="mt-2">{user.email}</p>
      <AdminLink userId={user.id} />
      <form onSubmit={changePassword} className="space-y-4">
        {!recovery && (
          <label className="block">Current password
            <input className={field} name="current" type="password" autoComplete="current-password" required />
          </label>
        )}
        <label className="block">New password
          <input className={field} name="password" type="password" autoComplete="new-password" minLength={8} required />
        </label>
        <button className="min-h-11 w-full rounded-[10px] bg-btn font-bold text-btnink">Change password</button>
      </form>
      {message && <p role="status" className="mt-4">{message}</p>}
      <button className="mt-6 min-h-11 underline" onClick={() => supabase.auth.signOut()}>Log out</button>
    </main>
  );
}