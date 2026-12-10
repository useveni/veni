"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { COUPONS, getProductBySlug } from "@/data/catalog";

export interface CartItem {
  key: string; // slug::colorId::size
  slug: string;
  colorId: string;
  size: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  totalCount: number;
  subtotal: number;
  couponCode: string | null;
  couponError: string | null;
  drawerOpen: boolean;
  sizeChartOpen: boolean;
  sizeChartTab: "oversized" | "regular";
  openDrawer: () => void;
  closeDrawer: () => void;
  openSizeChart: (tab?: "oversized" | "regular") => void;
  closeSizeChart: () => void;
  addItem: (
    item: { slug: string; colorId: string; size: string; quantity?: number },
    openAfterAdd?: boolean,
  ) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
}

const STORAGE_KEY = "veni_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [sizeChartTab, setSizeChartTab] = useState<"oversized" | "regular">(
    "oversized",
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          items?: CartItem[];
          couponCode?: string | null;
        };
        if (Array.isArray(parsed.items)) {
          const valid = parsed.items.filter((i) => getProductBySlug(i.slug));
          setItems(valid);
        }
        if (parsed.couponCode && COUPONS[parsed.couponCode]) {
          setCouponCode(parsed.couponCode);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, couponCode }),
      );
    } catch {
      // ignore
    }
  }, [items, couponCode, hydrated]);

  const addItem = useCallback(
    (
      input: { slug: string; colorId: string; size: string; quantity?: number },
      openAfterAdd = true,
    ) => {
      const qty = input.quantity ?? 1;
      const key = `${input.slug}::${input.colorId}::${input.size}`;
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: Math.min(10, i.quantity + qty) } : i,
          );
        }
        return [
          ...prev,
          {
            key,
            slug: input.slug,
            colorId: input.colorId,
            size: input.size,
            quantity: qty,
          },
        ];
      });
      if (openAfterAdd) setDrawerOpen(true);
    },
    [],
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.key === key ? { ...i, quantity: Math.min(10, i.quantity + delta) } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode(null);
    setCouponError(null);
  }, []);

  const applyCoupon = useCallback((rawCode: string): boolean => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setCouponError("Digite um código de cupom.");
      return false;
    }
    if (!COUPONS[normalized]) {
      setCouponError("Cupom não encontrado ou expirado.");
      return false;
    }
    setCouponCode(normalized);
    setCouponError(null);
    return true;
  }, []);

  const removeCoupon = useCallback(() => {
    setCouponCode(null);
    setCouponError(null);
  }, []);

  const openSizeChart = useCallback(
    (tab: "oversized" | "regular" = "oversized") => {
      setSizeChartTab(tab);
      setSizeChartOpen(true);
    },
    [],
  );

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = items.reduce((acc, i) => {
      const product = getProductBySlug(i.slug);
      return acc + (product ? product.price * i.quantity : 0);
    }, 0);

    return {
      items,
      hydrated,
      totalCount,
      subtotal: Math.round(subtotal * 100) / 100,
      couponCode,
      couponError,
      drawerOpen,
      sizeChartOpen,
      sizeChartTab,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      openSizeChart,
      closeSizeChart: () => setSizeChartOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
    };
  }, [
    items,
    hydrated,
    couponCode,
    couponError,
    drawerOpen,
    sizeChartOpen,
    sizeChartTab,
    openSizeChart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
