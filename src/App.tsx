import { useEffect, useState } from 'react';
import {
  withAuthenticator,
  type WithAuthenticatorProps,
} from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import {
  createInventoryItem,
  deleteInventoryItem,
  listInventoryItems,
  type InventoryItem,
} from './services/inventoryService';
import { Header } from './components/Header';
import { AddItemForm } from './components/AddItemForm';
import { InventoryGrid } from './components/InventoryGrid';
import {
  DEFAULT_CATEGORIES,
  MAX_CATEGORIES,
} from './types/inventory';
import './App.css';

export function App({ signOut, user }: WithAuthenticatorProps) {
  const currentUser =
    user?.signInDetails?.loginId ?? user?.username ?? 'Researcher';

  const [categories, setCategories] = useState<string[]>([
    ...DEFAULT_CATEGORIES,
  ]);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadItems() {
      try {
        setError(null);
        const loadedItems = await listInventoryItems();
        if (active) {
          setItems(loadedItems);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load inventory items.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadItems();
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = () => {
    signOut?.();
  };

  const handleAddCategory = (
    rawName: string
  ): { ok: boolean; error?: string } => {
    const trimmed = rawName.trim();
    if (!trimmed) {
      return { ok: false, error: 'Category name cannot be empty.' };
    }
    if (categories.length >= MAX_CATEGORIES) {
      return {
        ok: false,
        error: `Maximum limit of ${MAX_CATEGORIES} categories reached.`,
      };
    }
    const exists = categories.some(
      (cat) => cat.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      return { ok: false, error: `"${trimmed}" already exists.` };
    }

    setCategories((prev) => [...prev, trimmed]);
    return { ok: true };
  };

  const handleAddItem = async (newItem: {
    name: string;
    category: string;
    description: string;
    photoFile: File | null;
  }) => {
    setSubmitting(true);
    setError(null);
    try {
      const item = await createInventoryItem(newItem);
      setItems((prev) => [item, ...prev]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    setError(null);
    try {
      await deleteInventoryItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete inventory item.'
      );
    }
  };

  return (
    <main className="app-main app-main-workspace">
      <div className="app-shell">
        <Header
          currentUser={currentUser}
          totalItems={items.length}
          categoryCount={categories.length}
          onSignOut={handleSignOut}
        />

        {error && (
          <div className="form-error-banner" role="alert">
            {error}
          </div>
        )}

        <div className="workspace-grid">
          <AddItemForm
            categories={categories}
            onAddCategory={handleAddCategory}
            onAddItem={handleAddItem}
            isSubmitting={submitting}
          />
          <InventoryGrid
            items={items}
            onDeleteItem={handleDeleteItem}
            loading={loading}
          />
        </div>
      </div>
    </main>
  );
}

export default withAuthenticator(App, { hideSignUp: true });
