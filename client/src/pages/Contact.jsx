import { useState } from 'react';
import { useApi } from '../lib/useApi';

// Replace with the real business details
const business = { email: 'info@example.com', phone: '09XXXXXXXX', address: 'Your address', hours: 'Your opening hours' };
const field = 'mt-1 block min-h-11 w-full rounded-[10px] border border-line bg-card px-3 py-2 font-normal';

export default function Contact() {
  const branches = useApi('/api/branches');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setStatus('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setStatus('Thank you. Your message has been sent.');
    } catch {
      setStatus('Could not send your message. Please try again later.');
    }
    setBusy(false);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-10">
      <h1 className="text-4xl font-bold">Contact us</h1>
      <p className="mt-2 mb-5 text-muted">Questions about a product or an order? Send us a message.</p>
      <div className="grid items-start gap-5 md:grid-cols-2">
        <form onSubmit={submit} className="space-y-3.5 rounded-2xl bg-card p-4.5">
          <label className="block font-semibold">Name<input name="name" maxLength={100} required className={field} /></label>
          <label className="block font-semibold">Email<input name="email" type="email" maxLength={120} required className={field} /></label>
          <label className="block font-semibold">Message<textarea name="message" rows={6} maxLength={2000} required className={field} /></label>
          <button disabled={busy} className="min-h-11 w-full rounded-[10px] bg-btn text-btnink disabled:opacity-60">Send message</button>
          {status && <p role="status">{status}</p>}
        </form>
        <div className="rounded-2xl bg-card p-4.5 leading-7">
          <h2 className="mb-3 text-2xl font-bold">Reach us</h2>
          <p><b>Email</b><br />{business.email}</p>
          <p><b>Phone</b><br />{business.phone}</p>
          <p><b>Address</b><br />{business.address}</p>
          <p><b>Hours</b><br />{business.hours}</p>
        </div>
      </div>

      <h2 className="mt-10 text-2xl font-bold">Our stores</h2>
      <p className="mb-4 text-muted">Visit a branch near you, or shop online any time.</p>
      {branches.error && <p role="alert">{branches.error}</p>}
      {branches.data?.length === 0 && <p>Branch details are coming soon.</p>}
      <div className="grid gap-5 md:grid-cols-3">
        {branches.data?.map((b) => (
          <article key={b.id} className="rounded-2xl bg-card p-4.5">
            <h3 className="font-bold">{b.name}</h3>
            <p className="leading-7">{b.address}<br />{b.phone}<br />{b.hours}</p>
            <a className="inline-block py-3 font-bold" target="_blank" rel="noreferrer"
              href={b.map_url?.startsWith('https://') ? b.map_url : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`}>
              Get directions →
            </a>
          </article>
        ))}
      </div>
    </main>
  );
}