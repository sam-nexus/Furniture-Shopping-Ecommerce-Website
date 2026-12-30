import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Moon, ShoppingCart, Sun, User } from 'lucide-react';
import { useCart } from '../context/cartContext';
import { useWishlist } from '../context/wishlistContext';
import logo from '../assets/marefiya-light.png';

const icon = 'relative grid size-11 place-items-center rounded-full bg-white text-brand';

const Badge = ({ count }) =>
  count > 0 && (
    <span className="absolute -top-1 -right-1 min-w-5 rounded-full bg-[#8a5222] px-1 text-xs text-white">
      {count}
    </span>
  );

export default function Header() {
  const { count } = useCart();
  const { ids } = useWishlist();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <header className="flex flex-wrap items-center gap-3 bg-brand px-4 py-3 text-white sm:px-10">
      <Link to="/" className="mr-auto">
        <img src={logo} alt="Marefiya" className="h-10 sm:h-12" />
      </Link>
      <Link to="/wishlist" className={icon} aria-label={`Wishlist, ${ids.length} items`}>
        <Heart size={22} /><Badge count={ids.length} />
      </Link>
      <Link to="/cart" className={icon} aria-label={`Cart, ${count} items`}>
        <ShoppingCart size={22} /><Badge count={count} />
      </Link>
      <button className={icon} aria-label="Switch theme" onClick={() => setDark(!dark)}>
        {dark ? <Sun size={22} /> : <Moon size={22} />}
      </button>
      <Link to="/account" className={icon} aria-label="Profile"><User size={22} /></Link>
    </header>
  );
}