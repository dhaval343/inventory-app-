import React from 'react';
import { WoodenShelfLogo } from './WoodenShelfLogo';
import { LogOut } from 'lucide-react';

interface WelcomePageProps {
  onSignOut: () => void;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({ onSignOut }) => {
  return (
    <div className="welcome-container">
      <div className="welcome-content">
        <div className="welcome-logo-wrapper">
          <WoodenShelfLogo size={80} />
        </div>
        {/* Bold and centered text as explicitly requested */}
        <h1 className="welcome-title">
          <strong>Welcome</strong>
        </h1>
        <p className="welcome-subtitle">
          Authentication successful. Ready for inventory mobile camera capture and details flow.
        </p>

        <div className="welcome-actions">
          <button onClick={onSignOut} className="signout-button">
            <LogOut size={16} />
            <span>Back to Sign In</span>
          </button>
        </div>
      </div>
    </div>
  );
};
