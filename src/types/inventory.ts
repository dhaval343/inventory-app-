export const MAX_CATEGORIES = 5;

export const DEFAULT_CATEGORIES = [
  '4K/Blu-Ray discs',
  'Books',
  'Toys',
  'Electronics',
  'Misc',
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
