import { useState } from 'react';
import { useData } from '../context/DataContext';

export default function AdminAuth({ onNavigateHome }) {
  const { login, signup, loginWithOAuth2 } = useData();
  const [activeTab, setActiveTab] = useState('signin'); // 'signin' | 'signup'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Admin');

  const handleSignIn = (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = login(email, password);
      setLoading(false);
      if (!res.success) {
        setError(res.message);
      }
    }, 300);
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = signup({ name, email, password, role });
      setLoading(false);
      if (!res.success) {
        setError(res.message);
      }
    }, 300);
  };

  const handleOAuth2 = () => {
    setError('');
    setLoading(true);
    setTimeout(async () => {
      await loginWithOAuth2('google');
      setLoading(false);
    }, 400);
  };

  const fillDemoCredentials = () => {
    setEmail('admin@divinitypictures.com');
    setPassword('admin');
    setError('');
  };

  return (
    <div className="admin-auth-wrapper">
      <div className="admin-auth-card">
        <div className="admin-auth-brand">
          <h1 className="admin-auth-brand-title">Divinity Pictures</h1>
          <span className="admin-auth-brand-badge">Admin Studio Control</span>
        </div>

        {/* Tab switch between Sign In and Sign Up */}
        <div className="admin-auth-tabs">
          <button
            type="button"
            className={`admin-auth-tab ${activeTab === 'signin' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('signin');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`admin-auth-tab ${activeTab === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('signup');
              setError('');
            }}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="admin-error-banner">
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
              error
            </span>
            <span>{error}</span>
          </div>
        )}

        {/* OAuth 2.0 Integration Button */}
        <button
          type="button"
          className="admin-auth-oauth-btn"
          onClick={handleOAuth2}
          disabled={loading}
          title="Sign in via Google OAuth 2.0 protocol"
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Continue with Google (OAuth 2.0)
        </button>

        <div className="admin-auth-divider">or authenticate with email</div>

        {/* Sign In Form */}
        {activeTab === 'signin' && (
          <form className="admin-auth-form" onSubmit={handleSignIn}>
            <div className="admin-form-group">
              <label className="admin-form-label">Email Address</label>
              <input
                type="email"
                className="admin-form-input"
                placeholder="admin@divinitypictures.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="admin-form-group">
              <label className="admin-form-label">Password</label>
              <input
                type="password"
                className="admin-form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="admin-submit-btn" disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>

            {/* Quick Demo Credentials Assistant */}
            <div className="admin-auth-demo-box">
              <span>
                Demo: <strong>admin@divinitypictures.com</strong> / <strong>admin</strong>
              </span>
              <button
                type="button"
                className="admin-auth-demo-btn"
                onClick={fillDemoCredentials}
              >
                Auto Fill
              </button>
            </div>
          </form>
        )}

        {/* Sign Up Form */}
        {activeTab === 'signup' && (
          <form className="admin-auth-form" onSubmit={handleSignUp}>
            <div className="admin-form-group">
              <label className="admin-form-label">Full Name</label>
              <input
                type="text"
                className="admin-form-input"
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label className="admin-form-label">Email Address</label>
              <input
                type="email"
                className="admin-form-input"
                placeholder="rahul@divinitypictures.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label className="admin-form-label">Role</label>
              <select
                className="admin-form-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Admin">Admin</option>
                <option value="VFX Producer">VFX Producer</option>
                <option value="Studio Manager">Studio Manager</option>
                <option value="Super Admin">Super Admin</option>
              </select>
            </div>

            <div className="admin-form-group">
              <label className="admin-form-label">Password</label>
              <input
                type="password"
                className="admin-form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label className="admin-form-label">Confirm Password</label>
              <input
                type="password"
                className="admin-form-input"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="admin-submit-btn" disabled={loading}>
              {loading ? 'Creating Account...' : 'Register & Access Dashboard'}
            </button>
          </form>
        )}

        {/* Return to Live Site */}
        <div
          className="admin-auth-back-link"
          onClick={onNavigateHome}
          role="button"
          tabIndex={0}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
            arrow_back
          </span>
          Return to Divinity Pictures Website
        </div>
      </div>
    </div>
  );
}
