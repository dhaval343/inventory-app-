import { useState } from 'react';
import { SignIn } from './components/SignIn';
import { WelcomePage } from './components/WelcomePage';
import './App.css';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  return (
    <main className="app-main">
      {!isAuthenticated ? (
        <SignIn onSignIn={() => setIsAuthenticated(true)} />
      ) : (
        <WelcomePage onSignOut={() => setIsAuthenticated(false)} />
      )}
    </main>
  );
}

export default App;
