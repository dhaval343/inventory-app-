import React from 'react';
import { Archive, LogOut, Layers, Plus } from 'lucide-react';
import { WoodenShelfLogo } from './WoodenShelfLogo';
import { DEFAULT_CATEGORIES, MAX_CATEGORIES } from '../types/inventory';

export type WorkspacePage = 'add' | 'inventory';

interface HeaderProps {
  currentUser: string;
  activePage: WorkspacePage;
  onPageChange: (page: WorkspacePage) => void;
  onSignOut: () => void;
}

/**
 * Mobile-responsive application header showing brand identity,
 * current user, item/category counters, and Sign Out action.
 */
export const Header: React.FC<HeaderProps> = ({
  currentUser,
  activePage,
  onPageChange,
  onSignOut,
}) => {
  return (
    <header className="app-header">
      <div className="header-brand">
        <WoodenShelfLogo size={42} />
        <div>
          <h1 className="header-title">Inventory App</h1>
          <p className="header-subtitle">Signed in as {currentUser}</p>
        </div>
      </div>

      <div className="header-actions">
        <nav className="workspace-nav" aria-label="Inventory views">
          <button
            type="button"
            className={`workspace-nav-button${activePage === 'add' ? ' is-active' : ''}`}
            onClick={() => onPageChange('add')}
            aria-pressed={activePage === 'add'}
          >
            <Plus size={15} />
            <span>Add Item</span>
          </button>
          <button
            type="button"
            className={`workspace-nav-button${activePage === 'inventory' ? ' is-active' : ''}`}
            onClick={() => onPageChange('inventory')}
            aria-pressed={activePage === 'inventory'}
          >
            <Archive size={15} />
            <span>Inventory</span>
          </button>
        </nav>
        <div className="header-stat-pill" title="Fixed inventory categories">
          <Layers size={15} />
          <span>{DEFAULT_CATEGORIES.length} / {MAX_CATEGORIES} categories</span>
        </div>
        <button
          type="button"
          className="signout-button header-signout-btn"
          onClick={onSignOut}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  );
};
