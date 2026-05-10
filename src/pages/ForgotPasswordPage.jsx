import { useAuth } from '../hooks/useAuth';
import Logo from '../components/common/Logo';
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm';
import './LoginPage.css'; /* Reuses the same auth-page layout */

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const handleReset = async (email) => {
    await resetPassword(email);
  };

  return (
    <div className="auth-page">
      {/* Floating travel illustrations */}
      <div className="auth-page__illustration auth-page__illustration--airplane">
        <svg width="120" height="80" viewBox="0 0 120 80" fill="none">
          <path d="M10 60 Q30 20, 60 35 Q90 50, 110 15" stroke="#FFD4CC" strokeWidth="2" strokeDasharray="6 4" fill="none"/>
          <g transform="translate(105, 10) rotate(330)">
            <path d="M0 8 L20 0 L20 4 L30 4 L30 12 L20 12 L20 16 Z" fill="#FF6B6B" opacity="0.8"/>
          </g>
        </svg>
      </div>
      <div className="auth-page__illustration auth-page__illustration--balloon">
        <svg width="70" height="100" viewBox="0 0 70 100" fill="none">
          <ellipse cx="35" cy="35" rx="28" ry="34" fill="#FFE0D0" />
          <path d="M15 30 Q35 15, 55 30" stroke="#FF6B6B" strokeWidth="2" fill="none" opacity="0.5"/>
          <path d="M28 68 L35 80 L42 68" stroke="#B2BEC3" strokeWidth="1.5" fill="none"/>
          <rect x="30" y="80" width="10" height="12" rx="2" stroke="#B2BEC3" strokeWidth="1.5" fill="#FFF8F0"/>
        </svg>
      </div>

      {/* Auth card */}
      <div className="auth-card animate-fade-in-up">
        <div className="auth-card__header">
          <Logo size="md" />
          <h1 className="auth-card__title">Forgot Password?</h1>
          <p className="auth-card__subtitle">We'll help you get back in! 🔑</p>
        </div>
        <ForgotPasswordForm onSubmit={handleReset} />
      </div>
    </div>
  );
}
