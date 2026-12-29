import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  HIDDEN_SRL_BANNER_CONFIG,
  resolveSixRedLeafBannerConfig,
  SRL_STORE_IDS,
} from "../app/components/useSixRedLeafBannerConfig.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function source(rel: string) {
  return readFileSync(join(root, rel), "utf8");
}

test("SRL banner stays hidden until config explicitly enables this store", () => {
  assert.equal(HIDDEN_SRL_BANNER_CONFIG.visible, false);
  assert.equal(resolveSixRedLeafBannerConfig(null).visible, false);
  assert.equal(resolveSixRedLeafBannerConfig([]).visible, false);
  assert.equal(resolveSixRedLeafBannerConfig([{ enabled: false }]).visible, false);
  assert.equal(resolveSixRedLeafBannerConfig([{ enabled: "true" }]).visible, false);
  assert.equal(resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: "NMG" }]).visible, false);
  assert.equal(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["NMG01"] }]).visible,
    false,
  );
  assert.equal(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["nmg"] }]).visible,
    false,
  );
});

test("SRL banner shows only for an explicit enable and keeps href/image overrides", () => {
  const shown = resolveSixRedLeafBannerConfig([
    {
      enabled: true,
      disabled_stores: ["OTHER"],
      href: " https://sixredleaf.com/custom ",
      desktop_image: " https://cdn.example/desktop.webp ",
      mobile_image: "https://cdn.example/mobile.webp",
    },
  ]);
  assert.equal(shown.visible, true);
  assert.equal(shown.href, "https://sixredleaf.com/custom");
  assert.equal(shown.desktopImage, "https://cdn.example/desktop.webp");
  assert.equal(shown.mobileImage, "https://cdn.example/mobile.webp");

  const defaults = resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: [] }]);
  assert.equal(defaults.visible, true);
  assert.equal(defaults.href, "https://sixredleaf.com/delivery");
  assert.equal(defaults.desktopImage, null);
  assert.equal(defaults.mobileImage, null);
  assert.deepEqual(SRL_STORE_IDS, ["NMG", "NMG01", "native-medicine-garden"]);
});

test("SRL banner placements stay on the shared fail-closed component", () => {
  const hook = source("app/components/useSixRedLeafBannerConfig.ts");
  const banner = source("app/components/SixRedLeafTopBanner.tsx");
  const navbar = source("app/components/Navbar.tsx");
  const gbp = source("app/components/GBPLandingPage.tsx");

  assert.match(hook, /HIDDEN_SRL_BANNER_CONFIG/);
  assert.match(hook, /useState<SixRedLeafBannerConfig>\(HIDDEN_SRL_BANNER_CONFIG\)/);
  assert.match(hook, /visible: false/);
  assert.match(hook, /row\.enabled !== true/);
  assert.match(banner, /if \(isTvBoardPath\(pathname\) \|\| !srl\.visible\) return null;/);
  assert.match(navbar, /<SixRedLeafTopBanner \/>/);
  assert.match(gbp, /<SixRedLeafTopBanner \/>/);
});
