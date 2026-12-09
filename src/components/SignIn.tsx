import React, { useState } from 'react';
import { WoodenShelfLogo } from './WoodenShelfLogo';
import { User, Lock, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';

interface SignInProps {
  onSignIn: (username: string) => void;
}

export const SignIn: React.FC<SignInProps> = ({ onSignIn }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);

  // Safety feature: Password strength computation
  const getPasswordSafety = (pwd: string) => {
    if (!pwd) return { level: 0, label: 'Empty', color: '#64748b' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    switch (score) {
      case 1:
        return { level: 1, label: 'Weak', color: '#ef4444' };
      case 2:
        return { level: 2, label: 'Moderate', color: '#f59e0b' };
      case 3:
      case 4:
        return { level: 3, label: 'Strong & Secure', color: '#10b981' };
      default:
        return { level: 1, label: 'Very Weak', color: '#ef4444' };
    }
  };

  const safety = getPasswordSafety(password);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Detect Caps Lock state
    setCapsLockActive(e.getModifierState('CapsLock'));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // No backend auth required during Phase 2 local prototyping
    onSignIn(username.trim() || 'Researcher');
  };

  return (
    <div className="signin-container">
      <div className="signin-card">
        {/* Logo and Brand Title */}
        <div className="brand-header">
          <div className="logo-wrapper">
            <WoodenShelfLogo size={90} />
          </div>
          <h1 className="brand-title">Inventory App</h1>
          <p className="brand-subtitle">4-Tier Storage & Research Catalog</p>
        </div>

        {/* Sign In Form */}
        <form onSubmit={handleSubmit} className="signin-form" noValidate>
          {/* Username Field */}
          <div className="input-group">
            <label htmlFor="username" className="input-label">Username / Research ID</label>
            <div className="input-wrapper glowing-input-wrapper">
              <User className="input-icon" size={18} />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="glowing-input"
                autoComplete="username"
                required
              />
            </div>
          </div>

          {/* Password Field with Safety Features */}
          <div className="input-group">
            <div className="password-header-row">
              <label htmlFor="password" className="input-label">Password</label>
              {password.length > 0 && (
                <span className="safety-badge" style={{ color: safety.color }}>
                  <ShieldCheck size={14} style={{ display: 'inline', marginRight: 4 }} />
                  {safety.label}
                </span>
              )}
            </div>

            <div className="input-wrapper glowing-input-wrapper">
              <Lock className="input-icon" size={18} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyDown}
                placeholder="Enter your password"
                className="glowing-input"
                autoComplete="current-password"
                required
              />
              {/* Show/Hide Password Toggle */}
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide password' : 'Show password'}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Caps Lock Alert */}
            {capsLockActive && (
              <div className="capslock-warning">
                <AlertCircle size={14} />
                <span>Caps Lock is ON</span>
              </div>
            )}

            {/* Password Security Progress Bar */}
            {password.length > 0 && (
              <div className="strength-meter-container">
                <div
                  className="strength-meter-bar"
                  style={{
                    width: `${(safety.level / 3) * 100}%`,
                    backgroundColor: safety.color,
                  }}
                />
              </div>
            )}
          </div>

          {/* Glowing Light Blue Sign-In Button */}
          <button type="submit" className="glowing-submit-btn">
            Sign In
          </button>
        </form>

        <div className="signin-footer">
          <span>AWS Cloud-Connected Inventory Portal (Study Build)</span>
        </div>
      </div>
    </div>
  );
};
