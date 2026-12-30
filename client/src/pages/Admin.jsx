import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';

export default function Admin() {
  const { session } = useAuth();
  const [status, setStatus] = useState('Checking access...');
  const token = session?.access_token;

  useEffect(() => {
    if (!token) return;
    fetch('/api/admin/check', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setStatus(res.ok ? 'Welcome to the admin area.' : 'You do not have access.'))
      .catch(() => setStatus('Could not reach the server.'));
  }, [token]);

  if (session === null) return <Navigate to="/login" replace />;
  return <main className="p-10">{status}</main>;
}