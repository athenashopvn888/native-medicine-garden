"use client";

import { useEffect, useState } from "react";

const CONFIG_URL =
  "https://xiunwctdcneminuiylip.supabase.co/rest/v1/fleet_banner_config?id=eq.srl_top_banner&select=enabled,disabled_stores,href,desktop_image,mobile_image";
const CONFIG_KEY = "sb_publishable_0tzH7Rydb7yTIwRD286v1A_ouLWvOve";

export const SRL_STORE_IDS: string[] = ["NMG", "NMG01", "native-medicine-garden"];

const DEFAULT_HREF = "https://sixredleaf.com/delivery";

export type SixRedLeafBannerConfig = {
  visible: boolean;
  href: string;
  desktopImage: string | null;
  mobileImage: string | null;
};

export const HIDDEN_SRL_BANNER_CONFIG: SixRedLeafBannerConfig = {
  visible: false,
  href: DEFAULT_HREF,
  desktopImage: null,
  mobileImage: null,
};

function nonEmpty(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function resolveSixRedLeafBannerConfig(
  rows: unknown,
  storeIds: string[] = SRL_STORE_IDS,
): SixRedLeafBannerConfig {
  if (!Array.isArray(rows) || rows.length === 0) return HIDDEN_SRL_BANNER_CONFIG;
  const row = rows[0];
  if (!isRecord(row)) return HIDDEN_SRL_BANNER_CONFIG;
  if (row.enabled !== true) return HIDDEN_SRL_BANNER_CONFIG;
  if (row.disabled_stores != null && !Array.isArray(row.disabled_stores)) {
    return HIDDEN_SRL_BANNER_CONFIG;
  }

  const mine = new Set(storeIds.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const disabled = Array.isArray(row.disabled_stores)
    ? row.disabled_stores.map((s) => String(s).trim().toLowerCase())
    : [];
  if (disabled.some((s) => mine.has(s))) return HIDDEN_SRL_BANNER_CONFIG;

  return {
    visible: true,
    href: nonEmpty(row.href) ?? DEFAULT_HREF,
    desktopImage: nonEmpty(row.desktop_image),
    mobileImage: nonEmpty(row.mobile_image),
  };
}

export function useSixRedLeafBannerConfig(
  storeIds: string[] = SRL_STORE_IDS,
): SixRedLeafBannerConfig {
  const [config, setConfig] = useState<SixRedLeafBannerConfig>(HIDDEN_SRL_BANNER_CONFIG);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);

    fetch(CONFIG_URL, {
      cache: "no-store",
      headers: { apikey: CONFIG_KEY },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        setConfig(resolveSixRedLeafBannerConfig(rows, storeIds));
      })
      .catch(() => {
        setConfig(HIDDEN_SRL_BANNER_CONFIG);
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [storeIds]);

  return config;
}
