import { Link } from 'react-router-dom';
import logo from '../assets/marefiya-light.png';

const year = new Date().getFullYear();
const columns = [
  ['Shop', [['/shop', 'All products'], ['/cart', 'Your cart'], ['/wishlist', 'Wishlist']]],
  ['Help', [['/contact', 'Contact and stores'], ['/returns', 'Shipping and returns']]],
  ['Company', [['/blog', 'Blog'], ['/privacy', 'Privacy'], ['/terms', 'Terms']]],
];

export default function Footer() {
  return (
    <footer className="mt-10 bg-brand px-4 pt-10 pb-6 text-[#f9f5f0] sm:px-10">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-8">
        <div className="max-w-xs">
          <img src={logo} alt="Marefiya" className="h-15" />
          <p className="mt-2 text-[#cfc9c0]">Desks, chairs and storage for home and office.</p>
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} aria-label={title} className="flex flex-col gap-2.5">
            <b>{title}</b>
            {links.map(([to, label]) => (
              <Link key={to} to={to} className="text-[#cfc9c0] hover:text-white">{label}</Link>
            ))}
          </nav>
        ))}
      </div>
      <p className="mx-auto mt-7 max-w-6xl border-t border-[#45413c] pt-4 text-sm text-[#cfc9c0]">
        © {year} Marefiya. All rights reserved.
      </p>
    </footer>
  );
}