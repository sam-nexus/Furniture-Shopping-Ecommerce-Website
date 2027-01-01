import { total } from '../lib/cart';
import { money } from '../lib/format';

export default function Summary({ items, fee, children }) {
  return (
    <aside className="flex flex-col gap-3 self-start rounded-2xl border border-line bg-card p-4.5">
      <b className="text-xl">Order summary</b>
      <p className="flex justify-between"><span>Subtotal</span><span>{money(total(items))}</span></p>
      <p className="flex justify-between"><span>Delivery</span><span>{fee === undefined ? 'Calculated at checkout' : money(fee)}</span></p>
      <p className="flex justify-between border-t border-line pt-3 font-bold">
        <span>Total</span><span>{money(total(items) + (fee ?? 0))}</span>
      </p>
      {children}
    </aside>
  );
}