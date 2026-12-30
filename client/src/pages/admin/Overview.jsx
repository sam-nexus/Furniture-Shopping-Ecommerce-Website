import { useEffect, useState } from 'react';
import { money } from '../../lib/format';
import { supabase } from '../../lib/supabase';

const SOLD = ['paid', 'processing', 'delivered'];
const card = 'rounded-2xl bg-card p-5';

async function load() {
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);
  const [orders, low] = await Promise.all([
    supabase.from('orders').select('total, created_at, order_items(product_name, quantity)')
      .in('status', SOLD).gte('created_at', since.toISOString()),
    supabase.from('product_variants').select('id', { count: 'exact', head: true }).lte('stock', 3),
  ]);
  if (orders.error || low.error) throw new Error('Could not load the dashboard');

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(since);
    date.setDate(date.getDate() + i);
    const sales = orders.data
      .filter((o) => new Date(o.created_at).toDateString() === date.toDateString())
      .reduce((sum, o) => sum + Number(o.total), 0);
    return { label: date.toLocaleDateString('en-GB', { weekday: 'short' }), sales };
  });
  const sold = {};
  orders.data.flatMap((o) => o.order_items).forEach((i) => {
    sold[i.product_name] = (sold[i.product_name] ?? 0) + i.quantity;
  });
  const sales = days.reduce((sum, d) => sum + d.sales, 0);

  return {
    days,
    top: Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5),
    stats: [
      ['Sales', money(sales)],
      ['Orders', orders.data.length],
      ['Average order', money(orders.data.length ? sales / orders.data.length : 0)],
      ['Low stock items', low.count],
    ],
  };
}

export default function Overview() {
  const [data, setData] = useState();
  const [error, setError] = useState('');

  useEffect(() => {
    load().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Loading...</p>;
  const max = Math.max(1, ...data.days.map((d) => d.sales));

  return (
    <>
      <h1 className="text-3xl font-bold">Overview</h1>
      <p className="text-muted">Paid orders, last 7 days</p>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {data.stats.map(([label, value]) => (
          <div key={label} className={card}>{label}<div className="text-2xl font-bold">{value}</div></div>
        ))}
      </div>
      <section className={card}>
        <h2 className="mb-3 text-lg font-bold">Sales by day</h2>
        <div className="flex h-48 items-end gap-3">
          {data.days.map((d) => (
            <div key={d.label} title={money(d.sales)} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5 text-xs">
              <div className="w-full rounded-t-md bg-btn" style={{ height: `${(d.sales / max) * 85}%` }} />
              {d.label}
            </div>
          ))}
        </div>
      </section>
      <section className={card}>
        <h2 className="mb-3 text-lg font-bold">Top products</h2>
        {data.top.length === 0 && <p>No sales yet.</p>}
        {data.top.map(([name, quantity]) => (
          <p key={name} className="flex justify-between border-t border-line py-3"><span>{name}</span><b>{quantity} sold</b></p>
        ))}
      </section>
    </>
  );
}