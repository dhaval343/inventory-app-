import React, { useState } from 'react';
import { FolderOpen, Trash2, Clock, Pencil } from 'lucide-react';
import type { InventoryItem } from '../types/inventory';
import { ItemDetailModal } from './ItemDetailModal';
import { EditItemModal } from './EditItemModal';
import type { UpdateInventoryInput } from '../services/inventoryService';

interface InventoryGridProps {
  items: InventoryItem[];
  onDeleteItem: (id: string) => Promise<void>;
  onUpdateItem: (
    item: InventoryItem,
    input: UpdateInventoryInput
  ) => Promise<void>;
  loading?: boolean;
}

/**
 * Displays inventory items grouped by category in a responsive grid.
 */
export const InventoryGrid: React.FC<InventoryGridProps> = ({
  items,
  onDeleteItem,
  onUpdateItem,
  loading = false,
}) => {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);

  const handleDeleteItem = async (id: string) => {
    setDeletingItemId(id);
    try {
      await onDeleteItem(id);
    } finally {
      setDeletingItemId(null);
    }
  };

  if (loading) {
    return (
      <section className="inventory-panel" aria-labelledby="inventory-heading">
        <div className="section-header-row">
          <h2 id="inventory-heading" className="section-title">
            Inventory Grid
          </h2>
          <span className="section-badge">Loading</span>
        </div>
        <div className="empty-inventory-state" role="status">
          <p className="empty-state-text">Loading inventory...</p>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="inventory-panel" aria-labelledby="inventory-heading">
        <div className="section-header-row">
          <h2 id="inventory-heading" className="section-title">
            Inventory Grid
          </h2>
          <span className="section-badge">Grouped by Category</span>
        </div>

        <div className="empty-inventory-state">
          <FolderOpen size={42} className="empty-state-icon" />
          <h3 className="empty-state-title">No items on this page</h3>
          <p className="empty-state-text">
            Add an inventory item or use the page controls to browse your
            inventory.
          </p>
        </div>
      </section>
    );
  }

  const groupedByCategory = items.reduce<Record<string, InventoryItem[]>>(
    (acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    },
    {}
  );

  const categoryNames = Object.keys(groupedByCategory);

  return (
    <section className="inventory-panel" aria-labelledby="inventory-heading">
      <div className="section-header-row">
        <h2 id="inventory-heading" className="section-title">
          Inventory Grid
        </h2>
        <span className="section-badge">
          {categoryNames.length}{' '}
          {categoryNames.length === 1 ? 'Category' : 'Categories'}
        </span>
      </div>

      <div className="category-groups-list">
        {categoryNames.map((categoryName) => {
          const categoryItems = groupedByCategory[categoryName];
          return (
            <div key={categoryName} className="category-section">
              <div className="category-section-header">
                <h3 className="category-section-title">{categoryName}</h3>
                <span className="category-count-badge">
                  {categoryItems.length}
                </span>
              </div>

              <div className="inventory-cards-grid">
                {categoryItems.map((item) => (
                  <article key={item.id} className="inventory-card">
                    <button
                      type="button"
                      className="inventory-card-trigger"
                      onClick={() => setSelectedItem(item)}
                      aria-label={`View details for ${item.name}`}
                    >
                      <div className="inventory-card-media">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="inventory-card-img"
                        />
                      </div>
                      <div className="inventory-card-body">
                        <h4 className="inventory-card-title">{item.name}</h4>
                        {item.description && (
                          <p className="inventory-card-desc">
                            {item.description}
                          </p>
                        )}
                        <div className="inventory-card-meta">
                          <Clock size={12} />
                          <span>
                            {new Date(item.createdAt).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>
                    </button>
                    <div className="inventory-card-actions">
                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        className="delete-item-btn"
                        title={`Edit ${item.name}`}
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedItem?.id === item.id) {
                            setSelectedItem(null);
                          }
                          void handleDeleteItem(item.id);
                        }}
                        className="delete-item-btn"
                        title={`Remove ${item.name}`}
                        aria-label={`Remove ${item.name}`}
                        disabled={deletingItemId === item.id}
                      >
                        {deletingItemId === item.id ? (
                          <span aria-hidden="true">…</span>
                        ) : (
                          <Trash2 size={15} />
                        )}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <ItemDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
      {editingItem && (
        <EditItemModal
          key={editingItem.id}
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={onUpdateItem}
        />
      )}
    </section>
  );
};
