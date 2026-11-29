import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [notice] = useState(() => window.history.state?.usr?.message || '');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const result = await login(email.trim(), password);

      if (result.ok) {
        navigate('/admin', { replace: true });
      } else {
        setError(result.error || 'Email atau password salah.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Terjadi kesalahan saat login. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#080D10',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          backgroundColor: '#121417',
          border: '1px solid #23262B',
          borderRadius: '16px',
          padding: '32px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2
            style={{
              color: '#FFF',
              letterSpacing: '2px',
              margin: '0 0 4px 0',
            }}
          >
            VEYORA
          </h2>

          <p
            style={{
              color: '#A3AAB4',
              fontSize: '12px',
              margin: 0,
            }}
          >
            Login Khusus Admin Panel
          </p>

          {notice && <p role="status" style={{ color: '#A7F3D0', fontSize: '12px', margin: '12px 0 0' }}>{notice}</p>}
        </div>

        {error && (
          <div
            style={{
              padding: '10px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#FCA5A5',
              fontSize: '12px',
              borderRadius: '8px',
              textAlign: 'center',
              marginBottom: '16px',
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleLogin}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div>
            <label
              style={{
                display: 'block',
                color: '#A3AAB4',
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              Email Admin
            </label>

            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                backgroundColor: '#080D10',
                border: '1px solid #23262B',
                color: '#FFF',
                padding: '12px',
                borderRadius: '8px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
              placeholder="admin@veyora.studio"
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                color: '#A3AAB4',
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              Password
            </label>

            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                backgroundColor: '#080D10',
                border: '1px solid #23262B',
                color: '#FFF',
                padding: '12px',
                borderRadius: '8px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              backgroundColor: loading ? '#3F4851' : '#5C6773',
              color: '#FFF',
              fontWeight: 'bold',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '8px',
              fontSize: '13px',
            }}
          >
            {loading ? 'Memproses Login...' : 'Masuk Sekarang'}
          </button>
        </form>
      </div>
    </div>
  );
}
