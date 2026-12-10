import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  deleteInventoryItem,
  listInventoryItems,
  updateInventoryItem,
  type InventoryItem,
  type InventoryPageKey,
  type UpdateInventoryInput,
} from '../services/inventoryService';
import { InventoryGrid } from './InventoryGrid';

export function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [pageStarts, setPageStarts] = useState<
    Array<InventoryPageKey | undefined>
  >([undefined]);
  const [nextKey, setNextKey] = useState<InventoryPageKey>();
  const [pageIndex, setPageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPage = useCallback(
    async (startKey: InventoryPageKey | undefined, targetPage: number) => {
      try {
        const page = await listInventoryItems(startKey);
        setError(null);
        setItems(page.items);
        setNextKey(page.nextKey);
        setPageIndex(targetPage);
        setPageStarts((current) => [
          ...current.slice(0, targetPage),
          startKey,
        ]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load inventory items.'
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    listInventoryItems()
      .then((page) => {
        if (active) {
          setError(null);
          setItems(page.items);
          setNextKey(page.nextKey);
          setPageIndex(0);
          setPageStarts([undefined]);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load inventory items.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleNextPage = () => {
    if (nextKey && !loading) {
      setLoading(true);
      setError(null);
      void loadPage(nextKey, pageIndex + 1);
    }
  };

  const handlePreviousPage = () => {
    if (pageIndex > 0 && !loading) {
      setLoading(true);
      setError(null);
      void loadPage(pageStarts[pageIndex - 1], pageIndex - 1);
    }
  };

  const handleDeleteItem = async (id: string) => {
    setError(null);
    try {
      await deleteInventoryItem(id);
      setError(null);
      if (items.length === 1 && pageIndex > 0) {
        setLoading(true);
        await loadPage(pageStarts[pageIndex - 1], pageIndex - 1);
      } else {
        setItems((current) => current.filter((item) => item.id !== id));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete inventory item.'
      );
    }
  };

  const handleUpdateItem = async (
    item: InventoryItem,
    input: UpdateInventoryInput
  ) => {
    const updatedItem = await updateInventoryItem(item, input);
    setItems((current) =>
      current.map((currentItem) =>
        currentItem.id === updatedItem.id ? updatedItem : currentItem
      )
    );
  };

  return (
    <section className="inventory-page" aria-label="Inventory items">
      {error && (
        <div className="form-error-banner" role="alert">
          {error}
        </div>
      )}

      <InventoryGrid
        items={items}
        onDeleteItem={handleDeleteItem}
        onUpdateItem={handleUpdateItem}
        loading={loading}
      />

      {!loading && (pageIndex > 0 || nextKey !== undefined) && (
        <nav className="inventory-pagination" aria-label="Inventory pages">
          <button
            type="button"
            className="secondary-btn"
            onClick={handlePreviousPage}
            disabled={pageIndex === 0}
          >
            <ArrowLeft size={16} />
            <span>Previous</span>
          </button>
          <span className="inventory-page-number">Page {pageIndex + 1}</span>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleNextPage}
            disabled={!nextKey}
          >
            <span>Next</span>
            <ArrowRight size={16} />
          </button>
        </nav>
      )}
    </section>
  );
}
