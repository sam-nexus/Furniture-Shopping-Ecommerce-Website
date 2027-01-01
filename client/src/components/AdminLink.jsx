import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function AdminLink({ userId }) {
  const [role, setRole] = useState();

  useEffect(() => {
    supabase.from('profiles').select('role').eq('id', userId).single()
      .then(({ data }) => setRole(data?.role));
  }, [userId]);

  if (!['staff', 'owner'].includes(role)) return null;
  return <Link to="/admin" className="inline-block py-3 underline">Admin dashboard</Link>;
}