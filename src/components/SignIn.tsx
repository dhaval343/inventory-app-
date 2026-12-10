import { useAuthenticator } from '@aws-amplify/ui-react';
import { WoodenShelfLogo } from './WoodenShelfLogo';

export function SignInHeader() {
  return (
    <div className="signin-auth-header">
      <div className="logo-wrapper">
        <WoodenShelfLogo size={90} />
      </div>
      <h1 className="brand-title">Inventory App</h1>
      <p className="brand-subtitle">4-Tier Storage &amp; Research Catalog</p>
    </div>
  );
}

export function SignInFooter() {
  const { toForgotPassword } = useAuthenticator();

  return (
    <div className="signin-auth-footer">
      <button
        type="button"
        className="signin-forgot-link"
        onClick={toForgotPassword}
      >
        Forgot your password?
      </button>
      <p>AWS Cloud-Connected Inventory Portal (Study Build)</p>
    </div>
  );
}
