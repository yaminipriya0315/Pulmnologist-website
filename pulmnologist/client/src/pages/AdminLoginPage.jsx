import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { api } from '../api/client.js';
import { LungMark } from '../components/LungMark.jsx';
import '../styles/admin.css';

export function AdminLoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@respirocare.clinic');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getAdminMe()
      .then((res) => {
        if (res?.admin) {
          onLoginSuccess(res.admin);
          navigate('/admin', { replace: true });
        }
      })
      .catch(() => {});
  }, [navigate, onLoginSuccess]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.adminLogin(email, password);
      onLoginSuccess(res.admin);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="btb-login-shell">
      <div className="btb-login-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.6rem', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="btb-brand-mark" style={{ color: '#FFFFFF', background: 'linear-gradient(135deg, #253B32 0%, #568773 100%)' }}>
              <LungMark size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--btb-forest)', lineHeight: 1.15 }}>
                Beyond the Breath
              </div>
              <div style={{ fontFamily: 'var(--btb-font-dm)', fontSize: '0.76rem', color: 'var(--btb-text-muted)' }}>
                Admin Console
              </div>
            </div>
          </div>
          <Link
            to="/"
            style={{
              fontSize: '0.82rem',
              fontWeight: 600,
              color: 'var(--btb-botanical)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}
          >
            <ArrowLeft size={14} />
            Public Site
          </Link>
        </div>

        <h1 style={{ margin: '0 0 0.4rem', fontSize: '1.65rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--btb-forest)' }}>
          Admin Sign In
        </h1>
        <p style={{ margin: '0 0 1.45rem', fontFamily: 'var(--btb-font-dm)', fontSize: '0.9rem', color: 'var(--btb-text-muted)' }}>
          Access appointments, patient enquiries, specializations, consent videos, and doctor profile settings.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label className="btb-label" htmlFor="adm-email">Administrator Email</label>
            <input
              id="adm-email"
              type="email"
              required
              className="btb-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="btb-label" htmlFor="adm-pass">Password</label>
            <input
              id="adm-pass"
              type="password"
              required
              className="btb-input"
              placeholder="Enter administrator password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div style={{ background: '#fdecef', color: '#9e3545', padding: '0.72rem 0.9rem', borderRadius: '12px', fontSize: '0.86rem', fontWeight: 600 }}>
              {error}
            </div>
          )}

          <button type="submit" className="btb-btn btb-btn-primary" style={{ width: '100%', paddingBlock: '0.8rem' }} disabled={loading}>
            <Lock size={16} />
            {loading ? 'Verifying...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="btb-login-demo">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontWeight: 700, color: 'var(--btb-forest)', marginBottom: '0.32rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <ShieldCheck size={14} color="var(--btb-botanical)" />
              Demo Admin Credentials
            </span>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@respirocare.clinic');
                setPassword('RespiroAdmin@2026');
              }}
              className="btb-btn btb-btn-secondary btb-btn-sm"
              style={{ padding: '0.24rem 0.65rem', fontSize: '0.74rem' }}
            >
              <KeyRound size={12} />
              Auto-fill
            </button>
          </div>
          Email: <code>admin@respirocare.clinic</code> · Password: <code>RespiroAdmin@2026</code>
        </div>
      </div>
    </div>
  );
}
