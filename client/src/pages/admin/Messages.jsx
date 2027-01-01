import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function Messages() {
  const [messages, setMessages] = useState();
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(100)
      .then(({ data, error: failed }) => (failed ? setError(failed.message) : setMessages(data)));
  }, []);

  return (
    <>
      <h1 className="text-3xl font-bold">Messages</h1>
      {error && <p role="alert">{error}</p>}
      {!messages && !error && <p>Loading...</p>}
      {messages?.length === 0 && <p>No messages yet.</p>}
      {messages?.map((m) => (
        <article key={m.id} className="rounded-2xl bg-card p-5">
          <b>{m.name}</b> · <a className="underline" href={`mailto:${m.email}`}>{m.email}</a>
          <p className="text-sm text-muted">{new Date(m.created_at).toLocaleString('en-GB')}</p>
          <p className="mt-2 whitespace-pre-line">{m.message}</p>
        </article>
      ))}
    </>
  );
}