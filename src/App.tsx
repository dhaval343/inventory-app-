import { useState } from 'react';
import { SignIn } from './components/SignIn';
import { Header } from './components/Header';
import { AddItemForm } from './components/AddItemForm';
import { InventoryGrid } from './components/InventoryGrid';
import {
  DEFAULT_CATEGORIES,
  MAX_CATEGORIES,
  type InventoryItem,
} from './types/inventory';
import './App.css';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<string>('Researcher');
  const [categories, setCategories] = useState<string[]>([
    ...DEFAULT_CATEGORIES,
  ]);
  const [items, setItems] = useState<InventoryItem[]>([]);

  const handleSignIn = (username: string) => {
    setCurrentUser(username);
    setIsAuthenticated(true);
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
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

  const handleAddItem = (newItem: {
    name: string;
    category: string;
    description: string;
    imageUrl: string;
  }) => {
    const item: InventoryItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      name: newItem.name,
      category: newItem.category,
      description: newItem.description,
      imageUrl: newItem.imageUrl,
      userId: currentUser,
      createdAt: new Date().toISOString(),
    };
    setItems((prev) => [item, ...prev]);
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  if (!isAuthenticated) {
    return (
      <main className="app-main">
        <SignIn onSignIn={handleSignIn} />
      </main>
    );
  }

  return (
    <main className="app-main app-main-workspace">
      <div className="app-shell">
        <Header
          currentUser={currentUser}
          totalItems={items.length}
          categoryCount={categories.length}
          onSignOut={handleSignOut}
        />

        <div className="workspace-grid">
          <AddItemForm
            categories={categories}
            onAddCategory={handleAddCategory}
            onAddItem={handleAddItem}
          />
          <InventoryGrid items={items} onDeleteItem={handleDeleteItem} />
        </div>
      </div>
    </main>
  );
}

export default App;
