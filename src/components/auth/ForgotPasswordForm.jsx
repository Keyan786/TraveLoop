import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import { validateEmail } from '../../utils/validators';
import './ForgotPasswordForm.css';

export default function ForgotPasswordForm({ onSubmit, loading }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = validateEmail(email);
    if (!result.valid) {
      setError(result.message);
      return;
    }
    try {
      await onSubmit(email);
      setSent(true);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
  };

  if (sent) {
    return (
      <div className="forgot-form forgot-form--success">
        <div className="forgot-form__success-icon">
          <CheckCircle size={48} />
        </div>
        <h3>Check your inbox! 📬</h3>
        <p className="forgot-form__success-text">
          We've sent a password reset link to <strong>{email}</strong>. 
          It might take a minute to arrive.
        </p>
        <Link to="/login" className="forgot-form__back">
          ← Back to Log In
        </Link>
      </div>
    );
  }

  return (
    <form className="forgot-form" onSubmit={handleSubmit} noValidate>
      <p className="forgot-form__description">
        No worries, it happens! 😊 Enter your email and we'll send you a reset link.
      </p>
      <Input
        label="Email"
        type="email"
        name="email"
        placeholder="your.email@example.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError('');
        }}
        error={error}
        icon={<Mail size={18} />}
        required
      />

      <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
        Send Reset Link
      </Button>

      <Link to="/login" className="forgot-form__back">
        ← Back to Log In
      </Link>
    </form>
  );
}
