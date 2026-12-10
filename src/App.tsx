import { useState } from 'react';
import {
  withAuthenticator,
  type WithAuthenticatorProps,
} from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import {
  createInventoryItem,
  type CreateInventoryInput,
} from './services/inventoryService';
import { Header } from './components/Header';
import { AddItemForm } from './components/AddItemForm';
import { InventoryPage } from './components/InventoryPage';
import { SignInFooter, SignInHeader } from './components/SignIn';
import type { WorkspacePage } from './components/Header';
import './App.css';

export function App({ signOut, user }: WithAuthenticatorProps) {
  const currentUser =
    user?.signInDetails?.loginId ?? user?.username ?? 'Researcher';

  const [activePage, setActivePage] = useState<WorkspacePage>('add');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSignOut = () => {
    signOut?.();
  };

  const handleAddItem = async (newItem: CreateInventoryInput) => {
    setSubmitting(true);
    setNotice(null);
    try {
      await createInventoryItem(newItem);
      setNotice('Item saved. Open Inventory to view or edit it.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="app-main app-main-workspace">
      <div className="app-shell">
        <Header
          currentUser={currentUser}
          activePage={activePage}
          onPageChange={setActivePage}
          onSignOut={handleSignOut}
        />

        {notice && activePage === 'add' && (
          <div className="form-success-banner" role="status">
            {notice}
          </div>
        )}

        <div
          className={`workspace-grid workspace-grid-add${activePage === 'add' ? '' : ' is-hidden'}`}
          aria-hidden={activePage !== 'add'}
        >
          <AddItemForm
            onAddItem={handleAddItem}
            isSubmitting={submitting}
          />
        </div>

        {activePage === 'inventory' && <InventoryPage />}
      </div>
    </main>
  );
}

export default withAuthenticator(App, {
  hideSignUp: true,
  components: {
    SignIn: {
      Header: SignInHeader,
      Footer: SignInFooter,
    },
  },
  formFields: {
    signIn: {
      username: {
        label: 'Email address',
        placeholder: 'Enter your email',
      },
      password: {
        label: 'Password',
        placeholder: 'Enter your password',
      },
    },
  },
});
