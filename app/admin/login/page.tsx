'use client';
import { useState } from 'react';
import '../gallery/manager.css';
export default function Login() {
  const [password, setPassword] = useState(''),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false);
  return (
    <main className="manager-access">
      <h1>Your work. Your gallery.</h1>
      <p>Enter your gallery password to manage photos.</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            const r = await fetch('/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ password }),
            });
            if (r.ok) {
              location.href = '/admin/gallery';
              return;
            }
            setMessage(
              r.status === 429
                ? 'Too many attempts. Try again in 15 minutes.'
                : 'Could not sign in. Check your password.',
            );
          } catch {
            setMessage('Could not connect. Try again.');
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Gallery password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              display: 'block',
              padding: 12,
              margin: '12px 0',
              color: '#fff',
              background: '#151515',
              border: '1px solid #92773f',
              width: '100%',
            }}
          />
        </label>
        <button className="gold-button" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p role="status">{message}</p>
    </main>
  );
}
