import { useState } from 'react';
import type { ReactNode, FormEvent } from 'react';
import { ShieldCheck, LockKeyhole, LogOut } from 'lucide-react';

import {
  getDemoPassword,
  setDemoPassword,
  clearDemoPassword
} from '../utils/auth';

export default function AccessGate({
  children
}: {
  children: ReactNode
}) {
  const [authorized, setAuthorized] = useState(
    Boolean(getDemoPassword())
  );

  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function unlock(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/health', {
        headers: {
          'x-demo-password': password
        },
        cache: 'no-store'
      });

      if (response.status === 401) {
        throw new Error('Invalid access password');
      }

      if (!response.ok) {
        throw new Error('GPU cloud is unavailable');
      }

      setDemoPassword(password);
      setPassword('');
      setAuthorized(true);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Connection failed'
      );
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    clearDemoPassword();
    setAuthorized(false);
    setPassword('');
  }

  if (authorized) {
    return (
      <>
        <button
          onClick={logout}
          className="fixed bottom-5 right-5 z-50
                     flex items-center gap-2 rounded-xl
                     bg-slate-800 px-4 py-3 text-white
                     shadow-lg hover:bg-slate-700"
        >
          <LogOut size={18} />
          Logout
        </button>

        {children}
      </>
    );
  }

  return (
    <main className="min-h-screen flex items-center
                     justify-center bg-[#080b14] p-6
                     text-white">

      <div className="w-full max-w-md rounded-3xl
                      border border-slate-800
                      bg-slate-900/80 p-8 shadow-2xl">

        <div className="mx-auto mb-6 flex h-16 w-16
                        items-center justify-center
                        rounded-2xl bg-violet-600/20">
          <ShieldCheck
            size={34}
            className="text-violet-400"
          />
        </div>

        <h1 className="text-center text-3xl font-bold">
          Govind AI Vision
        </h1>

        <p className="mt-2 text-center text-slate-400">
          Private GPU Cloud Access
        </p>

        <form onSubmit={unlock} className="mt-8 space-y-4">

          <label className="block text-sm text-slate-300">
            Demo Access Password
          </label>

          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your access password"
            required
            className="w-full rounded-xl border
                       border-slate-700 bg-slate-950
                       px-4 py-3 outline-none
                       focus:border-violet-500"
          />

          {error && (
            <p className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center
                       justify-center gap-2 rounded-xl
                       bg-violet-600 py-3 font-semibold
                       hover:bg-violet-500
                       disabled:opacity-50"
          >
            <LockKeyhole size={18} />

            {loading
              ? 'Connecting to GPU Cloud...'
              : 'Access AI Vision'}
          </button>
        </form>

        <p className="mt-8 text-center text-xs
                      text-slate-500">
          Powered by NVIDIA RTX 5070 Ti
        </p>

        <p className="mt-3 text-center text-xs
                      text-violet-400">
          Jai Jai Shree Hit Harivansh
        </p>
      </div>
    </main>
  );
}
