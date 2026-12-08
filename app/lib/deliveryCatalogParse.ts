/**
 * Delivery catalog acceptance.
 * A same-store payload with priced products is the menu, including the
 * 49-product catalog that the old 50-product floor rejected.
 * Version ids and import times are not checked.
 * A failed or unusable read keeps the last good menu, then the shipped snapshot.
 */

export const DELIVERY_STORE_ID = "NM";
export const DELIVERY_CATALOG_URL = `https://milestone-1-demo.vercel.app/api/catalog?store=${encodeURIComponent(DELIVERY_STORE_ID)}`;

export type DeliveryMenuSnapshot<T = DeliveryProduct> = {
  products: T[];
  importedAt: string;
};

export type DeliveryMenuSource = "live" | "last-good" | "shipped";

export type DeliveryProduct = {
  publicProductId: string;
  name: string;
  tier: string;
  images: string[];
  priceOptions: { key?: string; label?: string; price?: number }[];
};

type Memory = typeof globalThis & { __nmgDeliveryLastGood?: DeliveryMenuSnapshot };

const memory = globalThis as Memory;

export function resetDeliveryCatalogCache(): void {
  memory.__nmgDeliveryLastGood = undefined;
}

export function validDeliveryProducts<T = DeliveryProduct>(raw: unknown): T[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((entry): entry is T => {
    if (!entry || typeof entry !== "object") return false;
    const product = entry as DeliveryProduct;
    return typeof product.publicProductId === "string"
      && product.publicProductId.length > 0
      && typeof product.name === "string"
      && product.name.trim().length > 0
      && typeof product.tier === "string"
      && product.tier.length > 0
      && Array.isArray(product.images)
      && Array.isArray(product.priceOptions)
      && product.priceOptions.length > 0;
  });
}

export function resolveDeliveryCatalog<T = DeliveryProduct>(input: {
  status: number;
  data: Record<string, unknown> | null;
  storeId: string;
  saved: DeliveryMenuSnapshot<T> | null;
  shipped: DeliveryMenuSnapshot<T>;
}): { products: T[]; importedAt: string; saved: DeliveryMenuSnapshot<T> | null; source: DeliveryMenuSource } {
  const fallback = () => {
    if (input.saved && input.saved.products.length > 0) {
      return { products: input.saved.products, importedAt: input.saved.importedAt, saved: input.saved, source: "last-good" as const };
    }
    return { products: input.shipped.products, importedAt: input.shipped.importedAt, saved: null, source: "shipped" as const };
  };

  const { status, data, storeId } = input;
  if (!data || data.code === "STORE_NOT_FOUND" || status < 200 || status >= 300 || data.ok === false) return fallback();
  if (data.storeId !== storeId) return fallback();
  const products = validDeliveryProducts<T>(data.products);
  if (products.length === 0) return fallback();
  const saved = { products, importedAt: String(data.importedAt || "") };
  return { products, importedAt: saved.importedAt, saved, source: "live" };
}

/** Remember a usable catalog on this process. A bad read does not erase it. */
export function commitDeliveryRead<T = DeliveryProduct>(
  status: number,
  data: Record<string, unknown> | null,
  shipped: DeliveryMenuSnapshot<T>,
): { products: T[]; importedAt: string; source: DeliveryMenuSource } {
  const saved = memory.__nmgDeliveryLastGood as DeliveryMenuSnapshot<T> | undefined;
  const decided = resolveDeliveryCatalog({
    status,
    data,
    storeId: DELIVERY_STORE_ID,
    saved: saved && saved.products.length > 0 ? saved : null,
    shipped,
  });
  if (decided.source === "live" && decided.saved) memory.__nmgDeliveryLastGood = decided.saved as DeliveryMenuSnapshot;
  return { products: decided.products, importedAt: decided.importedAt, source: decided.source };
}
