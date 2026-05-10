import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import { validateEmail, validatePassword } from '../../utils/validators';
import './LoginForm.css';

export default function LoginForm({ onSubmit, loading, error }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const emailResult = validateEmail(formData.email);
    const passResult = validatePassword(formData.password);

    const newErrors = {};
    if (!emailResult.valid) newErrors.email = emailResult.message;
    if (!passResult.valid) newErrors.password = passResult.message;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData.email, formData.password);
  };

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <Input
        label="Email"
        type="email"
        name="email"
        placeholder="your.email@example.com"
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        icon={<Mail size={18} />}
        required
      />
      <Input
        label="Password"
        type="password"
        name="password"
        placeholder="Enter your password"
        value={formData.password}
        onChange={handleChange}
        error={errors.password}
        icon={<Lock size={18} />}
        required
      />

      <div className="login-form__actions">
        <Link to="/forgot-password" className="login-form__forgot">
          Forgot your password?
        </Link>
      </div>

      {error && <p className="login-form__error">{error}</p>}

      <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
        Log In
      </Button>

      <p className="login-form__footer">
        Don't have an account? <Link to="/signup">Sign up</Link>
      </p>
    </form>
  );
}
