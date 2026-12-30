import { Link } from 'react-router-dom';
import { useCart } from '../context/cartContext';
import { total } from '../lib/cart';
import { money } from '../lib/format';

export default function Cart() {
  const { items, update, remove } = useCart();

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-10">
      <h1 className="text-3xl font-bold">Your cart</h1>
      {items.length === 0 && <p className="mt-4">Your cart is empty.</p>}

      {items.map((i) => (
        <div key={i.variantId} className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 text-brand">
          <Link to={`/product/${i.slug}`} className="mr-auto">
            <b>{i.name}</b>
            <p>{i.colour} · {money(i.price)}</p>
          </Link>
          <label>Qty{' '}
            <input type="number" min="1" max={i.stock} value={i.quantity}
              onChange={(e) => update(i.variantId, Number(e.target.value))}
              className="min-h-11 w-20 rounded-lg border border-[#ddd3c9] px-2" />
          </label>
          <button className="min-h-11 underline" onClick={() => remove(i.variantId)}>Remove</button>
        </div>
      ))}

      {items.length > 0 && (
        <div className="mt-6 text-right">
          <p className="text-xl font-bold">Subtotal: {money(total(items))}</p>
          <Link to="/checkout" className="mt-3 inline-block rounded-lg bg-brand px-6 py-3 text-white dark:bg-tan dark:text-brand">
            Checkout
          </Link>
        </div>
      )}
      <Link to="/" className="mt-4 inline-block py-3 underline">Continue shopping</Link>
    </main>
  );
}