import React, { useRef, useState } from 'react';
import { Camera, RefreshCw, Save, Tag, AlertCircle } from 'lucide-react';
import { DEFAULT_CATEGORIES } from '../types/inventory';
import type { CreateInventoryInput } from '../services/inventoryService';

interface AddItemFormProps {
  onAddItem: (item: CreateInventoryInput) => Promise<void>;
  isSubmitting: boolean;
}

/**
 * Mobile-responsive item capture form with HTML5 camera input,
 * local photo preview, custom category creation (max 20), and metadata fields.
 */
export const AddItemForm: React.FC<AddItemFormProps> = ({
  onAddItem,
  isSubmitting,
}) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string>('');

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

        {/* Fixed category selection */}
        <div className="input-group">
          <label htmlFor="item-category" className="input-label">
            Category
          </label>

          <div className="input-wrapper glowing-input-wrapper">
            <Tag className="input-icon" size={17} />
            <select
              id="item-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="glowing-input glowing-select"
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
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
