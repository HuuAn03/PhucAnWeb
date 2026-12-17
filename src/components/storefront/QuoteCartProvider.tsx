"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const STORAGE_KEY = "phucan_quote_cart_v1";

export interface QuoteCartItem {
  id: string;
  sku: string;
  name: string;
  slug: string;
  wholesale_price: number | null;
  moq: number;
  unit: string;
  packing_spec: string | null;
  thumbnail_url: string | null;
  category_slug: string | null;
  quantity: number;
}

export type QuoteCartProductInput = Omit<QuoteCartItem, "quantity">;

interface QuoteCartContextValue {
  items: QuoteCartItem[];
  totalItems: number;
  totalUnits: number;
  estimatedTotal: number;
  hasUnpricedItems: boolean;
  isOpen: boolean;
  lastAddedSku: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: QuoteCartProductInput, quantity?: number) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  dismissToast: () => void;
}

const QuoteCartContext = createContext<QuoteCartContextValue | null>(null);

function readStoredCart(): QuoteCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistCart(items: QuoteCartItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function QuoteCartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [items, setItems] = useState<QuoteCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedSku, setLastAddedSku] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const initial = readStoredCart();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(initial);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistCart(items);
  }, [items, hydrated]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showAddedNotice = useCallback((sku: string) => {
    setLastAddedSku(sku);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setLastAddedSku(null);
    }, 3600);
  }, []);

  const addItem = useCallback(
    (product: QuoteCartProductInput, quantity?: number) => {
      const addQty = Math.max(1, quantity ?? product.moq);
      setItems((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + addQty }
              : item
          );
        }
        return [...prev, { ...product, quantity: addQty }];
      });
      showAddedNotice(product.sku);
    },
    [showAddedNotice]
  );

  const updateQuantity = useCallback((id: string, quantity: number) => {
    const safeQty = Math.max(1, Math.floor(quantity) || 1);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: safeQty } : item
      )
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const openDrawer = useCallback(() => setIsOpen(true), []);
  const closeDrawer = useCallback(() => setIsOpen(false), []);
  const dismissToast = useCallback(() => setLastAddedSku(null), []);

  const value = useMemo<QuoteCartContextValue>(() => {
    const totalItems = items.length;
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const estimatedTotal = items.reduce(
      (sum, item) =>
        item.wholesale_price !== null
          ? sum + item.wholesale_price * item.quantity
          : sum,
      0
    );
    const hasUnpricedItems = items.some(
      (item) => item.wholesale_price === null
    );

    return {
      items,
      totalItems,
      totalUnits,
      estimatedTotal,
      hasUnpricedItems,
      isOpen,
      lastAddedSku,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      dismissToast,
    };
  }, [
    items,
    isOpen,
    lastAddedSku,
    openDrawer,
    closeDrawer,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    dismissToast,
  ]);

  return (
    <QuoteCartContext.Provider value={value}>
      {children}
    </QuoteCartContext.Provider>
  );
}

export function useQuoteCart() {
  const ctx = useContext(QuoteCartContext);
  if (!ctx) {
    throw new Error("useQuoteCart must be used within QuoteCartProvider");
  }
  return ctx;
}
