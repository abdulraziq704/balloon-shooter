import { useState } from 'react';
import { loginUser, registerUser } from '../api/authApi';

export default function AuthModal({ onSuccess, onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = isLogin 
        ? await loginUser(username, password) 
        : await registerUser(username, password);
        
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      onSuccess(data.username);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gameover-overlay" style={{ zIndex: 100 }}>
      <div className="gameover-card">
        <h2>{isLogin ? 'Login to Submit Score' : 'Create Account'}</h2>
        
        <form className="score-form" onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
            maxLength={20}
            required
            autoFocus
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            required
          />
          {error && <p className="submit-feedback error">{error}</p>}
          
          <button type="submit" className="btn btn-white-glow" disabled={loading || !username || !password} style={{ width: '100%', padding: '12px 20px', fontSize: '0.95rem' }}>
            {loading ? 'Authenticating...' : (isLogin ? 'Login' : 'Sign Up')}
          </button>
        </form>

        <div style={{ marginTop: '16px' }}>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
          >
            {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Login'}
          </button>
        </div>
        
        <div style={{ marginTop: '8px' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose} style={{ border: 'none', background: 'transparent' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
