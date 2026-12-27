"use client";

import { useEffect, useState } from "react";

const CONFIG_URL =
  "https://xiunwctdcneminuiylip.supabase.co/rest/v1/fleet_banner_config?id=eq.srl_top_banner&select=enabled,disabled_stores,href,desktop_image,mobile_image";
const CONFIG_KEY = "sb_publishable_0tzH7Rydb7yTIwRD286v1A_ouLWvOve";

export const SRL_STORE_IDS: string[] = ["NMG", "NMG01", "native-medicine-garden"];

const DEFAULT_HREF = "https://sixredleaf.com/delivery";

type BannerConfig = {
  visible: boolean;
  href: string;
  desktopImage: string | null;
  mobileImage: string | null;
};

const DEFAULT_CONFIG: BannerConfig = {
  visible: true,
  href: DEFAULT_HREF,
  desktopImage: null,
  mobileImage: null,
};

function nonEmpty(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

export function useSixRedLeafBannerConfig(storeIds: string[] = SRL_STORE_IDS): BannerConfig {
  const [config, setConfig] = useState<BannerConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const mine = new Set(storeIds.map((s) => s.trim().toLowerCase()).filter(Boolean));

    fetch(CONFIG_URL, {
      cache: "no-store",
      headers: { apikey: CONFIG_KEY },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        const row = Array.isArray(rows) ? rows[0] : null;
        if (!row) return;
        const disabled = Array.isArray(row.disabled_stores)
          ? row.disabled_stores.map((s: unknown) => String(s).trim().toLowerCase())
          : [];
        const offForThisStore = disabled.some((s: string) => mine.has(s));
        setConfig({
          visible: row.enabled !== false && !offForThisStore,
          href: nonEmpty(row.href) ?? DEFAULT_HREF,
          desktopImage: nonEmpty(row.desktop_image),
          mobileImage: nonEmpty(row.mobile_image),
        });
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [storeIds]);

  return config;
}
