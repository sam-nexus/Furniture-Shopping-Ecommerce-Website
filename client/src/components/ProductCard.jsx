import { Link } from 'react-router-dom';
import { useCart } from '../context/cartContext';
import { money } from '../lib/format';
import HeartButton from './HeartButton';
import Photo from './Photo';
import { toItem } from '../lib/cart';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const variants = product.product_variants;
  const variant = variants.find((v) => v.stock > 0) ?? variants[0];
  const to = `/product/${product.slug}`;

  return (
    <article className="relative flex flex-col gap-2 rounded-2xl bg-card p-2.5">
      <Link to={to}><Photo variant={variant} alt={product.name} /></Link>
      <HeartButton productId={product.id} name={product.name} className="absolute top-4.5 right-4.5" />
      <span className="text-sm text-muted">{product.categories?.name}</span>
      <h2 className="min-h-10 text-[15px] font-bold"><Link to={to}>{product.name}</Link></h2>
      {variant && <p className="text-lg font-bold">{money(variant.price)}</p>}
      <button
        disabled={!variant || variant.stock < 1}
                onClick={() => add(toItem(product, variant))}
        className="mt-auto min-h-11 rounded-[10px] bg-btn text-btnink disabled:opacity-50"
      >
        {variant?.stock > 0 ? 'Add to cart' : 'Out of stock'}
      </button>
    </article>
  );
}