export const MAX_CATEGORIES = 20;

export const DEFAULT_CATEGORIES = [
  'Electronics',
  'Lab Supplies',
  'Glassware',
  'Tools',
  'Documents',
] as const;

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  userId: string;
  createdAt: string;
}
