import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function MfaGate({ children }) {
  const [state, setState] = useState({ step: 'loading' });
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const level = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (level.data?.currentLevel === 'aal2') return setState({ step: 'done' });
      const factors = await supabase.auth.mfa.listFactors();
      if (factors.error) return setError(factors.error.message);
      const factor = factors.data.totp[0];
      setState(factor ? { step: 'code', factorId: factor.id } : { step: 'setup' });
    })();
  }, []);

  const setup = async () => {
    const factors = await supabase.auth.mfa.listFactors();
    for (const f of factors.data?.all.filter((x) => x.status === 'unverified') ?? []) {
      await supabase.auth.mfa.unenroll({ factorId: f.id });
    }
    const { data, error: failed } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: `Marefiya ${Date.now()}`,
    });
    if (failed) return setError(failed.message);
    setState({ step: 'code', factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  };

  const verify = async (e) => {
    e.preventDefault();
    const code = new FormData(e.currentTarget).get('code').trim();
    const { error: failed } = await supabase.auth.mfa.challengeAndVerify({ factorId: state.factorId, code });
    if (failed) return setError('That code did not work. Try the newest one.');
    setState({ step: 'done' });
  };

  if (state.step === 'done') return children;

  return (
    <main className="mx-auto my-10 w-full max-w-md self-start rounded-2xl bg-card p-6">
      <h1 className="mb-3 text-2xl font-bold">Two-factor login</h1>
      {state.step === 'loading' && <p>Loading...</p>}
      {state.step === 'setup' && (
        <>
          <p className="mb-4">Protect the admin area with an authenticator app on your phone.</p>
          <button onClick={setup} className="min-h-11 w-full rounded-[10px] bg-btn text-btnink">Set up now</button>
        </>
      )}
      {state.step === 'code' && (
        <form onSubmit={verify} className="space-y-4">
          {state.qr && (
            <>
              <p>Scan this with your authenticator app, then enter the 6-digit code.</p>
              <img src={state.qr} alt="QR code for your authenticator app" className="mx-auto size-48 bg-white p-2" />
              <p className="text-sm break-all text-muted">Or type this key: {state.secret}</p>
            </>
          )}
          <label className="block">6-digit code
            <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required
              className="mt-1 block min-h-11 w-full rounded-[10px] border border-line bg-card px-3" />
          </label>
          <button className="min-h-11 w-full rounded-[10px] bg-btn text-btnink">Verify</button>
        </form>
      )}
      {error && <p role="alert" className="mt-3">{error}</p>}
      <button className="mt-4 min-h-11 underline" onClick={() => supabase.auth.signOut()}>Log out</button>
    </main>
  );
}