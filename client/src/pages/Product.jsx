import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import HeartButton from '../components/HeartButton';
import Photo from '../components/Photo';
import { useCart } from '../context/cartContext';
import { money } from '../lib/format';
import { useApi } from '../lib/useApi';

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data, error, loading } = useApi(`/api/products/${encodeURIComponent(slug)}`);
  const [selected, setSelected] = useState(null);
  const { add } = useCart();

  if (loading) return <main className="p-10">Loading...</main>;
  if (error) return <main className="p-10" role="alert">{error}</main>;

  const variant = data.product_variants.find((v) => v.id === selected) ?? data.product_variants[0];

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-10">
      <button className="min-h-11 underline" onClick={() => navigate(-1)}>Back</button>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <Photo variant={variant} alt={`${data.name} ${variant?.colour ?? ''}`} />
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">{data.name}</h1>
          <p className="leading-7">{data.description}</p>
          {variant && (
            <>
              <p className="text-2xl font-bold">{money(variant.price)}</p>
              <p>Colour: {variant.colour}</p>
              <div className="flex gap-3">
                {data.product_variants.map((v) => (
                  <button
                    key={v.id}
                    aria-label={[v.colour, v.size].filter(Boolean).join(' ')}
                    aria-pressed={v.id === variant.id}
                    onClick={() => setSelected(v.id)}
                    style={{ background: v.colour_hex }}
                    className="size-11 rounded-full border border-gray-400 aria-pressed:ring-4 aria-pressed:ring-tan"
                  />
                ))}
              </div>
              <p>{variant.stock > 0 ? `${variant.stock} in stock` : 'Out of stock'}</p>
              <div className="flex gap-3">
                <button
                  disabled={variant.stock < 1}
                  onClick={() =>
                    add({
                      variantId: variant.id,
                      slug,
                      name: data.name,
                      colour: variant.colour,
                      price: Number(variant.price),
                      stock: variant.stock,
                    })
                  }
                  className="min-h-11 flex-1 rounded-lg bg-brand font-bold text-white disabled:opacity-50 dark:bg-tan dark:text-brand"
                >
                  Add to cart
                </button>
                <HeartButton productId={data.id} name={data.name} />
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}