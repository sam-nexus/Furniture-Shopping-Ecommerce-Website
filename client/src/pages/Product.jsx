import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import HeartButton from '../components/HeartButton';
import Photo from '../components/Photo';
import { useCart } from '../context/cartContext';
import { toItem } from '../lib/cart';
import { money } from '../lib/format';
import { useApi } from '../lib/useApi';

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data, error, loading } = useApi(`/api/products/${encodeURIComponent(slug)}`);
  const { add } = useCart();
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [added, setAdded] = useState(false);

  if (loading) return <main className="p-10">Loading...</main>;
  if (error) return <main className="p-10" role="alert">{error}</main>;

  const variant = data.product_variants.find((v) => v.id === selected) ?? data.product_variants[0];
  if (!variant) return <main className="p-10">This product is not available. <Link to="/shop" className="underline">Back to shop</Link></main>;

  const images = [...variant.product_images].sort((a, b) => a.position - b.position);
  const shown = { product_images: images[photo] ? [images[photo]] : [] };

  const choose = (id) => {
    setSelected(id);
    setPhoto(0);
    setQuantity(1);
    setAdded(false);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-10">
      <button className="min-h-11 underline" onClick={() => navigate(-1)}>← Back</button>
      <div className="mt-3 grid items-start gap-8 md:grid-cols-2">
        <div className="space-y-2.5">
          <Photo variant={shown} alt={`${data.name} ${variant.colour}`} />
          {images.length > 1 && (
            <div className="grid grid-cols-3 gap-2.5">
              {images.map((image, i) => (
                <button key={image.path} aria-label={`Photo ${i + 1}`} aria-pressed={i === photo} onClick={() => setPhoto(i)}
                  className="rounded-xl aria-pressed:ring-3 aria-pressed:ring-tan">
                  <Photo variant={{ product_images: [image] }} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-bold">{data.name}</h1>
          <p className="text-2xl font-bold">{money(variant.price)}</p>
          <p className="leading-7 text-muted">{data.description}</p>
          <div>
            <b>Colour: {variant.colour}{variant.size && ` · ${variant.size}`}</b>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {data.product_variants.map((v) => (
                <button key={v.id} aria-label={[v.colour, v.size].filter(Boolean).join(' ')} aria-pressed={v.id === variant.id}
                  onClick={() => choose(v.id)} style={{ background: v.colour_hex }}
                  className="size-11 rounded-full border border-gray-400 aria-pressed:ring-3 aria-pressed:ring-tan" />
              ))}
            </div>
          </div>
          <label className="font-bold">Quantity
            <input type="number" min="1" max={Math.min(variant.stock, 99)} value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-1 block min-h-11 w-24 rounded-[10px] border border-line bg-card px-3 font-normal" />
          </label>
          <div className="flex gap-2.5">
            <button disabled={variant.stock < 1}
              onClick={() => { add(toItem(data, variant, quantity)); setAdded(true); }}
              className="min-h-12 flex-1 rounded-[10px] bg-btn text-btnink disabled:opacity-50">
              {variant.stock > 0 ? 'Add to cart' : 'Out of stock'}
            </button>
            <HeartButton productId={data.id} name={data.name} />
          </div>
          {added && <p role="status">Added to cart. <Link to="/cart" className="underline">View cart</Link></p>}
          <h2 className="mt-2 text-xl font-bold">Details</h2>
          <p className="leading-8">
            Category: {data.categories?.name}<br />
            Availability: {variant.stock > 0 ? `${variant.stock} in stock` : 'Out of stock'}<br />
            Product code: {variant.sku}
          </p>
        </div>
      </div>
    </main>
  );
}