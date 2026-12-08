import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  commitDeliveryRead,
  resetDeliveryCatalogCache,
  resolveDeliveryCatalog,
  type DeliveryMenuSnapshot,
} from "../app/lib/deliveryCatalogParse.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const STORE = "NM";

function product(id: string) {
  return {
    publicProductId: id,
    name: `Strain ${id}`,
    tier: "Exotics",
    images: [`https://example.test/${id}.webp`],
    priceOptions: [{ key: "weight_28g", label: "28g", price: 100 }],
  };
}

function catalog(count: number, extra: Record<string, unknown> = {}) {
  return {
    ok: true,
    storeId: STORE,
    versionId: "fl-20261125000032-203af103",
    importedAt: "2026-11-25T00:00:13.239Z",
    products: Array.from({ length: count }, (_, index) => product(String(index + 1))),
    ...extra,
  };
}

const shipped: DeliveryMenuSnapshot = {
  products: [product("shipped")],
  importedAt: "2026-07-28T06:16:25.622Z",
};

test("a 49-product catalog is the live menu", () => {
  const decided = resolveDeliveryCatalog({ status: 200, data: catalog(49), storeId: STORE, saved: null, shipped });
  assert.equal(decided.source, "live");
  assert.equal(decided.products.length, 49);
  assert.equal(decided.importedAt, "2026-11-25T00:00:13.239Z");
  assert.equal(decided.saved?.products.length, 49);
});

test("a failed fetch keeps the last good menu, then the shipped snapshot", () => {
  resetDeliveryCatalogCache();
  try {
    const live = commitDeliveryRead(200, catalog(49), shipped);
    assert.equal(live.source, "live");
    assert.equal(live.products.length, 49);

    const failed = commitDeliveryRead(500, { ok: false, storeId: STORE }, shipped);
    assert.equal(failed.source, "last-good");
    assert.equal(failed.products.length, 49);
    assert.equal(failed.products[0]?.publicProductId, "1");

    const otherStore = commitDeliveryRead(200, { ok: true, storeId: "OTHER", products: [product("other-store")] }, shipped);
    assert.equal(otherStore.source, "last-good");
    assert.equal(otherStore.products.length, 49);
    assert.ok(otherStore.products.every((item) => item.publicProductId !== "other-store"));

    resetDeliveryCatalogCache();
    const cold = commitDeliveryRead(0, null, shipped);
    assert.equal(cold.source, "shipped");
    assert.equal(cold.products.length, 1);
    assert.equal(cold.products[0]?.publicProductId, "shipped");
  } finally {
    resetDeliveryCatalogCache();
  }
});

test("an empty or unpriced payload is not a menu", () => {
  const empty = resolveDeliveryCatalog({ status: 200, data: catalog(0), storeId: STORE, saved: null, shipped });
  assert.equal(empty.source, "shipped");
  const unpriced = resolveDeliveryCatalog({
    status: 200,
    data: { ok: true, storeId: STORE, products: [{ publicProductId: "x", name: "No price", tier: "Budget", images: [], priceOptions: [] }] },
    storeId: STORE,
    saved: null,
    shipped,
  });
  assert.equal(unpriced.source, "shipped");
});

test("the delivery loader no longer uses a 50-product floor", () => {
  const content = readFileSync(join(root, "app/delivery/DeliveryContent.tsx"), "utf8");
  const loader = readFileSync(join(root, "app/lib/deliveryCatalog.ts"), "utf8");
  const toronto = readFileSync(join(root, "app/weed-delivery-toronto/page.tsx"), "utf8");
  assert.doesNotMatch(content, /length >= 50|MIN_PRODUCTS/);
  assert.doesNotMatch(loader, /length >= 50|MIN_PRODUCTS/);
  assert.match(loader, /commitDeliveryRead/);
  assert.match(loader, /delivery-menu.json/);
  assert.match(toronto, /getDeliveryCatalog/);
  assert.match(content, /resolveDeliveryCatalog/);
});
