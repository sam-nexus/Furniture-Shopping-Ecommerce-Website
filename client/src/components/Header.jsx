import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { Heart, Moon, Search, ShoppingCart, Sun, User } from 'lucide-react';
import { useCart } from '../context/cartContext';
import { useWishlist } from '../context/wishlistContext';
import logo from '../assets/marefiya-light.png';

const icon = 'relative grid size-11 shrink-0 place-items-center rounded-full bg-card text-ink';
const links = [['/', 'Home'], ['/shop', 'Shop'], ['/blog', 'Blog'], ['/contact', 'Contact']];

const Badge = ({ count }) =>
  count > 0 && (
    <span className="absolute -top-1 -right-1 min-w-5 rounded-full bg-[#8a5222] px-1 text-center text-xs font-bold text-white">
      {count}
    </span>
  );

export default function Header() {
  const { count } = useCart();
  const { ids } = useWishlist();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const search = params.get('search') ?? '';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const submit = (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q').trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <header className="flex flex-wrap items-center gap-3 bg-brand px-4 py-3.5 text-white sm:gap-6 sm:px-10">
      <Link to="/" className="mr-auto sm:mr-1">
        <img src={logo} alt="Marefiya" className="h-10 sm:h-13" />
      </Link>
      <nav className="order-2 flex w-full gap-5 lg:order-none lg:w-auto">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'} className="py-2 hover:text-tan aria-[current=page]:font-bold">
            {label}
          </NavLink>
        ))}
      </nav>
      <form onSubmit={submit} role="search" className="order-3 flex min-h-11 w-full items-center gap-2 rounded-full border border-line bg-card px-3.5 text-muted sm:order-none sm:ml-auto sm:w-70">
        <Search size={20} />
        <input key={search} name="q" defaultValue={search} maxLength={80} aria-label="Search products"
          placeholder="Search furniture…" className="w-full min-w-0 bg-transparent text-ink outline-none" />
      </form>
      <div className="flex gap-2.5">
        <Link to="/wishlist" className={icon} aria-label={`Wishlist, ${ids.length} items`}>
          <Heart size={22} /><Badge count={ids.length} />
        </Link>
        <Link to="/cart" className={`${icon} !bg-tan !text-brand`} aria-label={`Cart, ${count} items`}>
          <ShoppingCart size={22} /><Badge count={count} />
        </Link>
        <button className={icon} aria-label="Switch theme" onClick={() => setDark(!dark)}>
          {dark ? <Sun size={22} /> : <Moon size={22} />}
        </button>
        <Link to="/account" className={icon} aria-label="Profile"><User size={22} /></Link>
      </div>
    </header>
  );
}