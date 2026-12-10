import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!item) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const getFocusableElements = (): HTMLElement[] => {
      if (!dialogRef.current) return [];
      return Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const focusable = getFocusableElements();
    if (focusable.length > 0) {
      focusable[0].focus();
    } else {
      dialogRef.current?.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const elements = getFocusableElements();
        if (elements.length === 0) {
          e.preventDefault();
          return;
        }
        const first = elements[0];
        const last = elements[elements.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current?.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current?.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [item, onClose]);

  if (!item) return null;

  const formattedFullTimestamp = new Date(item.createdAt).toLocaleString(
    undefined,
    {
      dateStyle: 'full',
      timeStyle: 'medium',
    }
  );

  return createPortal(
    <div
      className="item-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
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
    </div>,
    document.body
  );
};
