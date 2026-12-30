import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { useCart } from '../context/cartContext';
import { total } from '../lib/cart';
import { money } from '../lib/format';

const field = 'mt-1 block min-h-11 w-full rounded-lg border border-[#ddd3c9] px-3 py-2';

export default function Checkout() {
  const { session } = useAuth();
  const { items } = useCart();
  const [method, setMethod] = useState('delivery');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!items.length) {
    return <main className="p-10">Your cart is empty. <Link to="/" className="underline">Shop</Link></main>;
  }

  const submit = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session && { Authorization: `Bearer ${session.access_token}` }),
        },
        body: JSON.stringify({
          ...form,
          method,
          items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      sessionStorage.setItem('pendingOrder', data.txRef);
      window.location.assign(data.checkoutUrl);
    } catch (err) {
      setError(err.message || 'Could not start the payment');
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-lg p-4 sm:py-10">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">Full name
          <input className={field} name="name" autoComplete="name" maxLength={100} required />
        </label>
        <label className="block">Phone number
          <input className={field} name="phone" type="tel" autoComplete="tel" placeholder="09XXXXXXXX" required />
        </label>
        <label className="block">Email (optional)
          <input className={field} name="email" type="email" autoComplete="email" />
        </label>
        <fieldset>
          <legend>Receive your order</legend>
          {[['delivery', 'Deliver to my address'], ['pickup', 'Pick up at a branch']].map(([value, label]) => (
            <label key={value} className="flex min-h-11 items-center gap-2">
              <input type="radio" checked={method === value} onChange={() => setMethod(value)} />
              {label}
            </label>
          ))}
        </fieldset>
        {method === 'delivery' && (
          <label className="block">City and address
            <input className={field} name="address" autoComplete="street-address" maxLength={250} required />
          </label>
        )}
        <label className="block">Order note (optional)
          <textarea className={field} name="note" rows={3} maxLength={500} />
        </label>
        <p className="text-xl font-bold">Total: {money(total(items))}</p>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="min-h-12 w-full rounded-lg bg-brand font-bold text-white disabled:opacity-60 dark:bg-tan dark:text-brand">
          {busy ? 'Opening Chapa...' : 'Pay with Chapa'}
        </button>
      </form>
    </main>
  );
}