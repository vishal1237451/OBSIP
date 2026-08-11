import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import API from '../../api/axios';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    if (!token || !email) {
      setStatus('error');
      setMessage('Missing token or email parameters in verification URL.');
      return;
    }

    const verify = async () => {
      try {
        const res = await API.get(`/auth/verify-email?token=${token}&email=${encodeURIComponent(email)}`);
        setStatus('success');
        setMessage(res.data.message || 'Email verified successfully!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification link is invalid or has expired.');
      }
    };

    verify();
  }, [searchParams]);

  return (
    <div style={{ maxWidth: '440px', margin: '4rem auto', textAlign: 'center' }}>
      <div className="glass-card" style={{ padding: '3rem 2rem' }}>
        {status === 'verifying' && (
          <div>
            <Loader2 size={48} color="#e63946" className="pulse" style={{ animation: 'spin 1s linear infinite' }} />
            <h2 style={{ color: 'white', marginTop: '1rem' }}>Verifying Your Email...</h2>
            <p style={{ color: '#94a3b8', marginTop: '0.5rem' }}>Please wait a moment.</p>
          </div>
        )}

        {status === 'success' && (
          <div>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(6, 214, 160, 0.15)',
              color: '#06d6a0',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}>
              <CheckCircle2 size={40} />
            </div>
            <h2 style={{ color: 'white', marginBottom: '0.5rem' }}>Account Verified!</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '2rem' }}>
              {message}
            </p>
            <Link to="/login" className="btn-primary" style={{ width: '100%', padding: '0.8rem' }}>
              Sign In to Your Account
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.15)',
              color: '#ef4444',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}>
              <XCircle size={40} />
            </div>
            <h2 style={{ color: 'white', marginBottom: '0.5rem' }}>Verification Failed</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '2rem' }}>
              {message}
            </p>
            <Link to="/register" className="btn-secondary" style={{ width: '100%', padding: '0.8rem' }}>
              Back to Registration
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
