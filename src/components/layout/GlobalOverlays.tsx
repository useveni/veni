"use client";

import { CartDrawer } from "@/components/commerce/CartDrawer";
import { useCart } from "@/components/commerce/CartProvider";
import { SizeChartModal } from "@/components/ui/SizeChartModal";

export function GlobalOverlays() {
  const { sizeChartOpen, sizeChartTab, closeSizeChart } = useCart();

  return (
    <>
      <CartDrawer />
      <SizeChartModal
        open={sizeChartOpen}
        initialTab={sizeChartTab}
        onClose={closeSizeChart}
      />
    </>
  );
}
