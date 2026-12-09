import React from 'react';
import { LogOut, Layers, Package } from 'lucide-react';
import { WoodenShelfLogo } from './WoodenShelfLogo';
import { MAX_CATEGORIES } from '../types/inventory';

interface HeaderProps {
  currentUser: string;
  totalItems: number;
  categoryCount: number;
  onSignOut: () => void;
}

/**
 * Mobile-responsive application header showing brand identity,
 * current user, item/category counters, and Sign Out action.
 */
export const Header: React.FC<HeaderProps> = ({
  currentUser,
  totalItems,
  categoryCount,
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
        <div className="header-stat-pill" title="Total logged items">
          <Package size={15} />
          <span>{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
        </div>
        <div className="header-stat-pill" title="Active categories out of 20 maximum">
          <Layers size={15} />
          <span>{categoryCount} / {MAX_CATEGORIES} categories</span>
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
