import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import Summary from '../components/Summary';
import { useCart } from '../context/cartContext';
import { money } from '../lib/format';

export default function Cart() {
  const { items, update, remove } = useCart();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-10">
      <h1 className="mb-5 text-4xl font-bold">Your cart</h1>
      {items.length === 0 ? (
        <p>Your cart is empty. <Link to="/shop" className="underline">Browse products</Link></p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[3fr_1fr]">
          <div className="space-y-3">
            {items.map((i) => (
              <div key={i.variantId} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-card p-4.5">
                <Link to={`/product/${i.slug}`} className="w-22"><Photo variant={i} alt={i.name} /></Link>
                <Link to={`/product/${i.slug}`} className="flex-1 basis-40">
                  <b>{i.name}</b>
                  <span className="block text-sm text-muted">{i.colour}</span>
                </Link>
                <label>Qty{' '}
                  <input type="number" min="1" max={i.stock} value={i.quantity}
                    onChange={(e) => update(i.variantId, Number(e.target.value))}
                    className="min-h-11 w-18 rounded-[10px] border border-line bg-card px-2.5" />
                </label>
                <b>{money(i.price * i.quantity)}</b>
                <button className="min-h-11 underline" onClick={() => remove(i.variantId)}>Remove</button>
              </div>
            ))}
          </div>
          <Summary items={items}>
            <Link to="/checkout" className="rounded-[10px] bg-btn py-3 text-center font-bold text-btnink">Checkout</Link>
            <Link to="/shop" className="text-center underline">Continue shopping</Link>
          </Summary>
        </div>
      )}
    </main>
  );
}