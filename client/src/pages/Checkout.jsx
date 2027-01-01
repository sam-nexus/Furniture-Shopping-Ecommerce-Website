import { useState } from 'react';
import { Link } from 'react-router-dom';
import Summary from '../components/Summary';
import { useAuth } from '../context/authContext';
import { useCart } from '../context/cartContext';
import { money } from '../lib/format';
import { useApi } from '../lib/useApi';

const field = 'mt-1 block min-h-11 w-full rounded-[10px] border border-line bg-card px-3 py-2';

export default function Checkout() {
  const { session } = useAuth();
  const { items } = useCart();
  const areas = useApi('/api/delivery-areas');
  const branches = useApi('/api/branches');
  const [method, setMethod] = useState('delivery');
  const [areaId, setAreaId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const area = areas.data?.find((a) => String(a.id) === areaId);
  const fee = method === 'pickup' ? 0 : area && Number(area.fee);

  if (!items.length) {
    return <main className="p-10">Your cart is empty. <Link to="/shop" className="underline">Shop</Link></main>;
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
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-10">
      <h1 className="text-4xl font-bold">Checkout</h1>
      <div className="mt-5 grid gap-6 lg:grid-cols-[3fr_1fr]">
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-card p-4.5">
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
            {[['delivery', 'Deliver to my location'], ['pickup', 'Pick up at a branch']].map(([value, label]) => (
              <label key={value} className="flex min-h-11 items-center gap-2">
                <input type="radio" checked={method === value} onChange={() => setMethod(value)} />
                {label}
              </label>
            ))}
          </fieldset>
          {method === 'delivery' ? (
            <>
              <label className="block">Delivery area
                <select className={field} name="areaId" required value={areaId} onChange={(e) => setAreaId(e.target.value)}>
                  <option value="">Choose your area</option>
                  {areas.data?.map((a) => <option key={a.id} value={a.id}>{a.name} · {money(a.fee)}</option>)}
                </select>
              </label>
              {areas.data?.length === 0 && <p>Delivery is not available yet. Please choose branch pickup.</p>}
              <label className="block">Your exact location
                <input className={field} name="address" autoComplete="street-address" placeholder="Street, building, landmark" maxLength={250} required />
              </label>
            </>
          ) : (
            <label className="block">Pickup branch
              <select className={field} name="branchId" required defaultValue="">
                <option value="">Choose a branch</option>
                {branches.data?.map((b) => <option key={b.id} value={b.id}>{b.name} · {b.address}</option>)}
              </select>
            </label>
          )}
          <label className="block">Order note (optional)
            <textarea className={field} name="note" rows={3} maxLength={500} />
          </label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="min-h-12 w-full rounded-[10px] bg-btn font-bold text-btnink disabled:opacity-60">
            {busy ? 'Opening Chapa...' : 'Pay with Chapa'}
          </button>
        </form>
        <Summary items={items} fee={fee}>
          <span className="text-sm text-muted">No account needed. You finish paying on Chapa’s secure page.</span>
        </Summary>
      </div>
    </main>
  );
}