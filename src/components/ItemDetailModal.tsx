import React, { useEffect } from 'react';
import { X, Clock, Tag } from 'lucide-react';
import type { InventoryItem } from '../types/inventory';

interface ItemDetailModalProps {
  item: InventoryItem | null;
  onClose: () => void;
}

/**
 * Resolution-adaptive modal displaying the full uncropped item photo,
 * full description, category, and full upload timestamp.
 */
export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  onClose,
}) => {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const formattedFullTimestamp = new Date(item.createdAt).toLocaleString(
    undefined,
    {
      dateStyle: 'full',
      timeStyle: 'medium',
    }
  );

  return (
    <div
      className="item-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={onClose}
    >
      <div
        className="item-modal-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="item-modal-header">
          <div className="item-modal-title-group">
            <h3 id="item-modal-title" className="item-modal-title">
              {item.name}
            </h3>
            <span className="item-modal-category">
              <Tag size={13} />
              <span>{item.category}</span>
            </span>
          </div>
          <button
            type="button"
            className="item-modal-close-btn"
            onClick={onClose}
            aria-label="Close item details"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {item.imageUrl && (
          <div className="item-modal-media">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="item-modal-img"
            />
          </div>
        )}

        <div className="item-modal-details">
          <div className="item-modal-desc-block">
            <span className="item-modal-label">Description</span>
            <p className="item-modal-desc">
              {item.description || 'No description provided.'}
            </p>
          </div>

          <div className="item-modal-meta">
            <Clock size={14} />
            <span>Uploaded: {formattedFullTimestamp}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
