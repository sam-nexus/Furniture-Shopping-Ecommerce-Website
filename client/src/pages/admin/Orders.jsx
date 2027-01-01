import { useEffect, useState } from 'react';
import { money } from '../../lib/format';
import { supabase } from '../../lib/supabase';

const NEXT = {
  pending: ['cancelled'],
  paid: ['processing', 'refunded'],
  processing: ['delivered', 'refunded'],
  delivered: ['refunded'],
};

export default function Orders() {
  const [orders, setOrders] = useState();
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    supabase.from('orders')
      .select('*, order_items(id, product_name, quantity, unit_price)')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data, error: failed }) => (failed ? setError(failed.message) : setOrders(data)));
  }, [version]);

  const change = async (id, status) => {
    if (!window.confirm(`Mark order #${id} as ${status}?`)) return;
    const { error: failed } = await supabase.rpc('set_order_status', { p_id: id, p_status: status });
    setError(failed?.message ?? '');
    setVersion((n) => n + 1);
  };

  return (
    <>
      <h1 className="text-3xl font-bold">Orders</h1>
      {error && <p role="alert">{error}</p>}
      {!orders && !error && <p>Loading...</p>}
      {orders?.length === 0 && <p>No orders yet.</p>}
      {orders?.map((o) => (
        <details key={o.id} className="rounded-2xl bg-card p-5">
          <summary className="cursor-pointer">
            <b>#{o.id} · {o.customer_name}</b> · {money(o.total)} · {o.status}
          </summary>
          <div className="mt-3 space-y-2">
            <p>{new Date(o.created_at).toLocaleString('en-GB')}</p>
            <p>{o.phone}{o.email && ` · ${o.email}`}</p>
            <p>
              {o.delivery_method === 'pickup'
                ? `Pickup at: ${o.branch_name}`
                : `Deliver to: ${o.delivery_area}, ${o.address} (fee ${money(o.delivery_fee)})`}
            </p>
            {o.note && <p><b>Note:</b> {o.note}</p>}
            {o.order_items.map((i) => (
              <p key={i.id} className="border-t border-line pt-2">{i.quantity} × {i.product_name} · {money(i.unit_price)}</p>
            ))}
            <div className="flex flex-wrap gap-2">
              {NEXT[o.status]?.map((status) => (
                <button key={status} onClick={() => change(o.id, status)} className="min-h-11 rounded-[10px] border border-line px-4">
                  Mark {status}
                </button>
              ))}
            </div>
          </div>
        </details>
      ))}
    </>
  );
}