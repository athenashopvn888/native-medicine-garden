import shippedMenu from "../delivery/delivery-menu.json";
import { commitDeliveryRead, DELIVERY_CATALOG_URL, DELIVERY_STORE_ID, validDeliveryProducts } from "./deliveryCatalogParse";

function shippedSnapshot() {
  if (shippedMenu.storeId !== DELIVERY_STORE_ID) return { products: [], importedAt: "" };
  return {
    products: validDeliveryProducts(shippedMenu.products),
    importedAt: String(shippedMenu.importedAt || ""),
  };
}

function warnFallback(source: string) {
  console.warn(source === "last-good"
    ? "[delivery] catalog fetch failed; serving the last good menu"
    : "[delivery] catalog fetch failed; serving the shipped menu");
}

/** Server read. Never throws: a failed fetch serves the in-process menu, then the shipped snapshot. */
export async function getDeliveryCatalog() {
  const shipped = shippedSnapshot();
  try {
    const response = await fetch(DELIVERY_CATALOG_URL, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(15000),
    });
    const text = await response.text();
    let data: Record<string, unknown> | null = null;
    try {
      const parsed = JSON.parse(text) as unknown;
      data = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null;
    } catch {
      data = null;
    }
    const decided = commitDeliveryRead(response.status, data, shipped);
    if (decided.source !== "live") warnFallback(decided.source);
    return decided;
  } catch {
    const decided = commitDeliveryRead(0, null, shipped);
    warnFallback(decided.source);
    return decided;
  }
}
