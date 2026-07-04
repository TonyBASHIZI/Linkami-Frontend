import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/client';
import { useAuthStore } from '../stores/auth.store';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
  * { box-sizing: border-box; }
        .auth-container {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, #0D0B1F 0%, #160D2E 100%);
          font-family: Inter, sans-serif; padding: 24px;
        }
        .auth-card {
          width: 100%; max-width: 400px;
          background: #16132E;
          border: 1px solid #2A2550;
          border-radius: 20px; padding: 40px;
        }
        .auth-logo {
          width: 72px; height: 72px;
          border-radius: 18px; margin-bottom: 20px;
          margin-left: auto; margin-right: auto;
          display: block;
        }
        .auth-title { font-size: 22px; font-weight: 700; color: #ffffff; margin-bottom: 6px; text-align: center; }
        .auth-subtitle { font-size: 14px; color: #A89EC9; margin-bottom: 28px; text-align: center; }
        .auth-field { margin-bottom: 16px; }
        .auth-label { display: block; font-size: 13px; font-weight: 500; color: #A89EC9; margin-bottom: 6px; }
        .auth-input {
          width: 100%; padding: 11px 14px;
          background: #0D0B1F; border: 1px solid #2A2550;
          border-radius: 10px; color: #ffffff; font-size: 15px;
          font-family: inherit; outline: none; transition: border-color 0.15s;
        }
        .auth-input:focus { border-color: #7B5CF5; }
        .auth-btn {
          width: 100%; padding: 12px;
          background: linear-gradient(135deg, #7B5CF5, #4F8EF7);
          border: none; border-radius: 10px;
          color: white; font-size: 15px; font-weight: 600;
          font-family: inherit; cursor: pointer; margin-top: 8px;
          transition: opacity 0.15s;
        }
        .auth-btn:hover { opacity: 0.9; }
        .auth-btn:disabled { opacity: 0.5; cursor: default; }
        .auth-error {
          background: rgba(240,84,122,0.1); border: 1px solid rgba(240,84,122,0.3);
          border-radius: 8px; padding: 10px 14px;
          color: #F0547A; font-size: 13px; margin-bottom: 16px;
        }
        .auth-link { text-align: center; margin-top: 20px; font-size: 14px; color: #A89EC9; }
        .auth-link a { color: #9B7FF7; font-weight: 500; cursor: pointer; }
`;

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authApi.login({ email, password });
      setAuth(data.user, data.accessToken);
      navigate('/discover');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="auth-root">
        <div className="auth-card">
          <img src="/logo-200.png" alt="Linkami" style={{ width: 56, height: 56, borderRadius: 14, marginBottom: 24, display: 'block' }} className="auth-logo" />
          <p className="auth-subtitle">Sign in to find friends near you</p>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label className="auth-label">Email</label>
              <input className="auth-input" type="email" placeholder="you@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            </div>
            <div className="auth-field">
              <label className="auth-label">Password</label>
              <input className="auth-input" type="password" placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="auth-footer">No account? <Link to="/register">Create one</Link></p>
        </div>
      </div>
    </>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ email: '', username: '', displayName: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      const { data } = await authApi.register({
        email: form.email,
        username: form.username,
        password: form.password,
        displayName: form.displayName || undefined,
      });
      setAuth(data.user, data.accessToken);
      navigate('/verify-email');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="auth-root">
        <div className="auth-card">
          <img src="/logo-200.png" alt="Linkami" style={{ width: 56, height: 56, borderRadius: 14, marginBottom: 24, display: 'block' }} className="auth-logo" />
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Join and find friends around you</p>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label className="auth-label">Email</label>
              <input className="auth-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={(e) => update('email', e.target.value)} required autoFocus />
            </div>
            <div className="auth-field">
              <label className="auth-label">Username</label>
              <input className="auth-input" type="text" placeholder="your_handle"
                value={form.username} onChange={(e) => update('username', e.target.value)}
                required minLength={3} maxLength={50} />
            </div>
            <div className="auth-field">
              <label className="auth-label">Display name <span style={{color:'#52525b'}}>(optional)</span></label>
              <input className="auth-input" type="text" placeholder="How friends will see you"
                value={form.displayName} onChange={(e) => update('displayName', e.target.value)} />
            </div>
            <div className="auth-divider">password</div>
            <div className="auth-field">
              <label className="auth-label">Password</label>
              <input className="auth-input" type="password" placeholder="Min 8 characters"
                value={form.password} onChange={(e) => update('password', e.target.value)}
                required minLength={8} />
            </div>
            <div className="auth-field">
              <label className="auth-label">Confirm password</label>
              <input className="auth-input" type="password" placeholder="••••••••"
                value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} required />
            </div>
            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </>
  );
}
