import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, User } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import { validateEmail, validatePassword, validateName, validatePasswordMatch } from '../../utils/validators';
import './SignupForm.css';

export default function SignupForm({ onSubmit, loading, error }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const getPasswordStrength = () => {
    if (!formData.password) return null;
    const result = validatePassword(formData.password);
    return result.strength;
  };

  const strengthLabel = {
    weak: 'Weak',
    medium: 'Getting there',
    strong: 'Strong! 💪',
  };

  const strengthColor = {
    weak: '#FF6B6B',
    medium: '#FFA502',
    strong: '#66BB6A',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nameResult = validateName(formData.name);
    const emailResult = validateEmail(formData.email);
    const passResult = validatePassword(formData.password);
    const matchResult = validatePasswordMatch(formData.password, formData.confirmPassword);

    const newErrors = {};
    if (!nameResult.valid) newErrors.name = nameResult.message;
    if (!emailResult.valid) newErrors.email = emailResult.message;
    if (!passResult.valid) newErrors.password = passResult.message;
    if (!matchResult.valid) newErrors.confirmPassword = matchResult.message;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData.email, formData.password, formData.name);
  };

  const strength = getPasswordStrength();

  return (
    <form className="signup-form" onSubmit={handleSubmit} noValidate>
      <Input
        label="Full Name"
        type="text"
        name="name"
        placeholder="Your name"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        icon={<User size={18} />}
        required
      />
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
      <div>
        <Input
          label="Password"
          type="password"
          name="password"
          placeholder="Create a password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          icon={<Lock size={18} />}
          required
        />
        {strength && (
          <div className="signup-form__strength">
            <div className="signup-form__strength-bar">
              <div
                className="signup-form__strength-fill"
                style={{
                  width: strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%',
                  background: strengthColor[strength],
                }}
              />
            </div>
            <span
              className="signup-form__strength-label"
              style={{ color: strengthColor[strength] }}
            >
              {strengthLabel[strength]}
            </span>
          </div>
        )}
      </div>
      <Input
        label="Confirm Password"
        type="password"
        name="confirmPassword"
        placeholder="Confirm your password"
        value={formData.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        icon={<Lock size={18} />}
        required
      />

      {error && <p className="signup-form__error">{error}</p>}

      <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
        Create Account
      </Button>

      <p className="signup-form__footer">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </form>
  );
}
