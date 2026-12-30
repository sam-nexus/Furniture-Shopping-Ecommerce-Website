import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { useWishlist } from '../context/wishlistContext';

export default function HeartButton({ productId, name, className = '' }) {
  const { user } = useAuth();
  const { ids, toggle } = useWishlist();
  const navigate = useNavigate();
  const saved = ids.includes(productId);

  return (
    <button
      aria-label={`${saved ? 'Remove' : 'Add'} ${name} ${saved ? 'from' : 'to'} wishlist`}
      aria-pressed={saved}
      onClick={() => (user ? toggle(productId) : navigate('/login'))}
      className={`grid size-11 place-items-center rounded-full border border-[#ddd3c9] bg-white text-brand ${className}`}
    >
      <Heart size={22} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}