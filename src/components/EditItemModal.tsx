import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, Save, X } from 'lucide-react';
import { DEFAULT_CATEGORIES } from '../types/inventory';
import type {
  InventoryItem,
  UpdateInventoryInput,
} from '../services/inventoryService';

interface EditItemModalProps {
  item: InventoryItem;
  onClose: () => void;
  onSave: (item: InventoryItem, input: UpdateInventoryInput) => Promise<void>;
}

export function EditItemModal({
  item,
  onClose,
  onSave,
}: EditItemModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState(item.name);
  const [category, setCategory] = useState(
    DEFAULT_CATEGORIES.some((value) => value === item.category)
      ? item.category
      : ''
  );
  const [description, setDescription] = useState(item.description);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('input')?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, saving]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave(item, {
        name,
        category,
        description,
        photoFile,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update inventory item.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="item-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="item-modal-dialog edit-item-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-item-title"
      >
        <div className="item-modal-header">
          <h2 id="edit-item-title" className="item-modal-title">
            Edit Inventory Item
          </h2>
          <button
            type="button"
            className="item-modal-close-btn"
            onClick={onClose}
            aria-label="Close edit form"
            disabled={saving}
          >
            <X size={18} />
          </button>
        </div>

        <form className="edit-item-form" onSubmit={handleSubmit}>
          <label className="input-group">
            <span className="input-label">Item Name</span>
            <input
              className="glowing-input glowing-input-plain"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={120}
            />
          </label>

          <label className="input-group">
            <span className="input-label">Category</span>
            <select
              className="glowing-input glowing-select edit-item-select"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
            >
              <option value="" disabled>
                Select a category
              </option>
              {DEFAULT_CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="input-group">
            <span className="input-label">Description</span>
            <textarea
              className="glowing-input glowing-input-plain glowing-textarea"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
            />
          </label>

          <label className="input-group">
            <span className="input-label">Replace Photo (optional)</span>
            <input
              className="edit-item-file"
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setPhotoFile(file);
                setPhotoPreview(file ? URL.createObjectURL(file) : null);
              }}
            />
          </label>

          {(photoPreview ?? item.imageUrl) && (
            <img
              src={photoPreview ?? item.imageUrl}
              alt={`${name || item.name} preview`}
              className="edit-item-preview"
            />
          )}

          {error && (
            <div className="form-error-banner" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="edit-item-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="glowing-submit-btn save-item-btn"
              disabled={saving}
            >
              <Save size={17} />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
