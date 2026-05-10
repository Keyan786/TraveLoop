import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Logo from '../components/common/Logo';
import LoginForm from '../components/auth/LoginForm';
import './LoginPage.css';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (email, password) => {
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Floating travel illustrations */}
      <div className="auth-page__illustration auth-page__illustration--airplane">
        <svg width="120" height="80" viewBox="0 0 120 80" fill="none">
          <path d="M10 60 Q30 20, 60 35 Q90 50, 110 15" stroke="#FFD4CC" strokeWidth="2" strokeDasharray="6 4" fill="none"/>
          <g transform="translate(105, 10) rotate(330)">
            <path d="M0 8 L20 0 L20 4 L30 4 L30 12 L20 12 L20 16 Z" fill="#FF6B6B" opacity="0.8"/>
            <path d="M10 4 L10 0 L16 4 Z" fill="#FFA502" opacity="0.6"/>
            <path d="M10 12 L10 16 L16 12 Z" fill="#FFA502" opacity="0.6"/>
          </g>
        </svg>
      </div>
      <div className="auth-page__illustration auth-page__illustration--balloon">
        <svg width="70" height="100" viewBox="0 0 70 100" fill="none">
          <ellipse cx="35" cy="35" rx="28" ry="34" fill="#FFE0D0" />
          <path d="M15 30 Q35 15, 55 30" stroke="#FF6B6B" strokeWidth="2" fill="none" opacity="0.5"/>
          <path d="M12 40 Q35 25, 58 40" stroke="#FFA502" strokeWidth="2" fill="none" opacity="0.4"/>
          <path d="M28 68 L35 80 L42 68" stroke="#B2BEC3" strokeWidth="1.5" fill="none"/>
          <rect x="30" y="80" width="10" height="12" rx="2" stroke="#B2BEC3" strokeWidth="1.5" fill="#FFF8F0"/>
          <line x1="35" y1="68" x2="35" y2="80" stroke="#B2BEC3" strokeWidth="1"/>
        </svg>
      </div>
      <div className="auth-page__illustration auth-page__illustration--palm">
        <svg width="90" height="110" viewBox="0 0 90 110" fill="none">
          <path d="M45 110 L45 50" stroke="#C49A6C" strokeWidth="4" strokeLinecap="round"/>
          <path d="M45 55 Q20 20, 5 30" stroke="#66BB6A" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7"/>
          <path d="M45 50 Q70 15, 85 28" stroke="#66BB6A" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7"/>
          <path d="M45 52 Q15 35, 10 50" stroke="#81C784" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6"/>
          <path d="M45 48 Q60 30, 80 45" stroke="#81C784" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6"/>
          <path d="M45 50 Q40 25, 45 10" stroke="#66BB6A" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8"/>
        </svg>
      </div>
      <div className="auth-page__illustration auth-page__illustration--suitcase">
        <svg width="80" height="70" viewBox="0 0 80 70" fill="none">
          <rect x="5" y="20" width="35" height="28" rx="4" fill="#4FC3F7" opacity="0.6"/>
          <rect x="25" y="12" width="35" height="32" rx="5" fill="#FFA502" opacity="0.7"/>
          <rect x="40" y="5" width="30" height="40" rx="5" fill="#FF6B6B" opacity="0.6"/>
          <line x1="55" y1="5" x2="55" y2="0" stroke="#636E72" strokeWidth="2" strokeLinecap="round"/>
          <circle cx="15" cy="52" r="4" fill="#B2BEC3" opacity="0.5"/>
          <circle cx="50" cy="52" r="4" fill="#B2BEC3" opacity="0.5"/>
        </svg>
      </div>
      <div className="auth-page__illustration auth-page__illustration--compass">
        <svg width="50" height="50" viewBox="0 0 50 50" fill="none">
          <circle cx="25" cy="25" r="22" stroke="#FFD4CC" strokeWidth="2" fill="#FFF8F0" opacity="0.7"/>
          <polygon points="25,8 28,22 25,18 22,22" fill="#FF6B6B" opacity="0.8"/>
          <polygon points="25,42 22,28 25,32 28,28" fill="#B2BEC3" opacity="0.6"/>
        </svg>
      </div>

      {/* Auth card */}
      <div className="auth-card animate-fade-in-up">
        <div className="auth-card__header">
          <Logo size="md" />
          <h1 className="auth-card__title">Welcome to Traveloop</h1>
          <p className="auth-card__subtitle">Plan your next adventure with ease!</p>
        </div>
        <LoginForm onSubmit={handleLogin} loading={loading} error={error} />
      </div>
    </div>
  );
}
