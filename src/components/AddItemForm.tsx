import React, { useRef, useState } from 'react';
import { Camera, Plus, RefreshCw, Save, Tag, AlertCircle } from 'lucide-react';
import { MAX_CATEGORIES } from '../types/inventory';
import type { CreateInventoryInput } from '../services/inventoryService';

interface AddItemFormProps {
  categories: string[];
  onAddCategory: (categoryName: string) => { ok: boolean; error?: string };
  onAddItem: (item: CreateInventoryInput) => Promise<void>;
  isSubmitting: boolean;
}

/**
 * Mobile-responsive item capture form with HTML5 camera input,
 * local photo preview, custom category creation (max 20), and metadata fields.
 */
export const AddItemForm: React.FC<AddItemFormProps> = ({
  categories,
  onAddCategory,
  onAddItem,
  isSubmitting,
}) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(categories[0] ?? 'Other');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string>('');

  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState('');

  const atCategoryLimit = categories.length >= MAX_CATEGORIES;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Please select or capture a valid image file.');
      return;
    }

    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    setImagePreview('');
    setPhotoFile(null);
    if (cameraInputRef.current) {
      cameraInputRef.current.value = '';
    }
    if (galleryInputRef.current) {
      galleryInputRef.current.value = '';
    }
  };

  const handleCreateCategory = () => {
    const trimmed = newCategoryName.trim();
    const result = onAddCategory(trimmed);
    if (!result.ok) {
      setCategoryError(result.error ?? 'Unable to add category.');
      return;
    }
    setCategory(trimmed);
    setNewCategoryName('');
    setCategoryError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!photoFile || !imagePreview) {
      setFormError('Please capture or choose a photo of the item.');
      return;
    }
    if (!trimmedName) {
      setFormError('Please enter an item name.');
      return;
    }

    setFormError('');
    try {
      await onAddItem({
        name: trimmedName,
        category,
        description: description.trim(),
        photoFile,
      });
      setName('');
      setDescription('');
      handleClearImage();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save inventory item.'
      );
    }
  };

  return (
    <section className="add-form-card" aria-labelledby="add-item-heading">
      <div className="section-header-row">
        <h2 id="add-item-heading" className="section-title">
          Add Inventory Item
        </h2>
        <span className="section-badge">Camera + Details</span>
      </div>

      <form onSubmit={handleSubmit} className="add-item-form" noValidate>
        {/* HTML5 Mobile Camera Input & Local Preview */}
        <div className="input-group">
          <span className="input-label">Item Photo</span>

          <input
            ref={cameraInputRef}
            id="camera-input"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageChange}
            className="sr-only-input"
          />
          <input
            ref={galleryInputRef}
            id="gallery-input"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="sr-only-input"
          />

          {!imagePreview ? (
            <div className="camera-dropzone">
              <Camera size={28} className="camera-icon" />
              <span className="camera-prompt">Add a photo of the item</span>
              <span className="camera-hint">
                Take a new photo or choose one from your device
              </span>
              <div className="preview-actions">
                <label htmlFor="camera-input" className="secondary-btn">
                  <Camera size={15} />
                  <span>Take Photo</span>
                </label>
                <label htmlFor="gallery-input" className="secondary-btn">
                  <span>Choose from Gallery</span>
                </label>
              </div>
            </div>
          ) : (
            <div className="image-preview-box">
              <img
                src={imagePreview}
                alt="Captured item preview"
                className="image-preview-el"
              />
              <div className="preview-actions">
                <label htmlFor="camera-input" className="secondary-btn">
                  <RefreshCw size={15} />
                  <span>Take Another</span>
                </label>
                <label htmlFor="gallery-input" className="secondary-btn">
                  <span>Choose from Gallery</span>
                </label>
                <button
                  type="button"
                  onClick={handleClearImage}
                  className="secondary-btn secondary-btn-danger"
                >
                  Remove
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Item Name */}
        <div className="input-group">
          <label htmlFor="item-name" className="input-label">
            Item Name
          </label>
          <div className="input-wrapper glowing-input-wrapper">
            <input
              id="item-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Digital Oscilloscope Probe"
              className="glowing-input glowing-input-plain"
              required
            />
          </div>
        </div>

        {/* Category Select + Add New Category (Max 20) */}
        <div className="input-group">
          <div className="password-header-row">
            <label htmlFor="item-category" className="input-label">
              Category
            </label>
            <span className="category-limit-text">
              {categories.length} / {MAX_CATEGORIES} max
            </span>
          </div>

          <div className="input-wrapper glowing-input-wrapper">
            <Tag className="input-icon" size={17} />
            <select
              id="item-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="glowing-input glowing-select"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="new-category-row">
            <div className="input-wrapper glowing-input-wrapper new-category-input-wrap">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  if (categoryError) setCategoryError('');
                }}
                placeholder={
                  atCategoryLimit
                    ? 'Maximum 20 categories reached'
                    : 'New category name...'
                }
                disabled={atCategoryLimit}
                aria-label="New category name"
                className="glowing-input glowing-input-plain"
              />
            </div>
            <button
              type="button"
              onClick={handleCreateCategory}
              disabled={atCategoryLimit || !newCategoryName.trim()}
              className="add-category-btn"
            >
              <Plus size={16} />
              <span>Add</span>
            </button>
          </div>

          {categoryError && (
            <div className="capslock-warning" role="alert">
              <AlertCircle size={14} />
              <span>{categoryError}</span>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="input-group">
          <label htmlFor="item-description" className="input-label">
            Description
          </label>
          <div className="input-wrapper glowing-input-wrapper">
            <textarea
              id="item-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Shelf location, condition, or research notes..."
              rows={3}
              className="glowing-input glowing-input-plain glowing-textarea"
            />
          </div>
        </div>

        {formError && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={16} />
            <span>{formError}</span>
          </div>
        )}

        <button
          type="submit"
          className="glowing-submit-btn save-item-btn"
          disabled={isSubmitting}
        >
          <Save size={18} />
          <span>{isSubmitting ? 'Saving...' : 'Save Item'}</span>
        </button>
      </form>
    </section>
  );
};
