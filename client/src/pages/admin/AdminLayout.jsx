import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet } from 'react-router-dom';
import { User } from 'lucide-react';
import { useAuth } from '../../context/authContext';
import { supabase } from '../../lib/supabase';
import logo from '../../assets/marefiya-light.png';
import MfaGate from './MfaGate';

const links = [['/admin', 'Overview'], ['/admin/products', 'Products'], ['/admin/orders', 'Orders'], ['/admin/delivery', 'Delivery'],
['/admin/branches', 'Branches'], ['/admin/messages', 'Messages'], ['/admin/blog', 'Blog']];

export default function AdminLayout() {
  const { session, user } = useAuth();
  const [access, setAccess] = useState({});
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    supabase.from('profiles').select('role').eq('id', userId).single()
      .then(({ data }) => setAccess({ userId, role: data?.role ?? 'none' }));
  }, [userId]);

  if (session === null) return <Navigate to="/login" replace />;
  if (!userId || access.userId !== userId) return <p className="p-10">Checking access...</p>;
  if (!['staff', 'owner'].includes(access.role)) return <p className="p-10">You do not have access.</p>;

  return (
    <MfaGate>
      <div className="flex min-h-screen flex-col md:flex-row">
      <div className="flex min-h-screen flex-col md:flex-row">
        <nav aria-label="Admin" className="flex flex-wrap gap-1 bg-brand p-4 text-[#f9f5f0] md:w-56 md:flex-col md:flex-nowrap">
          <Link to="/" className="w-full px-3 pb-3">
            <img src={logo} alt="Marefiya" className="h-12" />
            <b>Admin</b>
          </Link>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'} className="rounded-[10px] px-3 py-2.5 aria-[current=page]:bg-[#6b4331] aria-[current=page]:font-bold">
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-7">
          <details className="relative self-end">
            <summary aria-label="Admin profile menu" className="grid size-11 cursor-pointer list-none place-items-center rounded-full border border-line bg-card">
              <User size={22} />
            </summary>
            <div className="absolute right-0 z-10 mt-2 w-52 rounded-xl border border-line bg-card p-1.5">
              <Link to="/account" className="block px-3 py-3">Change password</Link>
              <button className="w-full px-3 py-3 text-left font-bold" onClick={() => supabase.auth.signOut()}>Log out</button>
            </div>
          </details>
          <Outlet />
        </main>
      </div>
    </div>
    </MfaGate>
  );
}