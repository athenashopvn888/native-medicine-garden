"use client";

import { usePathname } from "next/navigation";
import styles from "./SixRedLeafTopBanner.module.css";
import { useSixRedLeafBannerConfig } from "./useSixRedLeafBannerConfig";

const BANNER_ALT = "Native cigarette carton delivery Toronto - Six Red Leaf (Sponsored)";
const BANNER_ARIA_LABEL = "SixRedLeaf Smoke Shop - Native Smoke Delivery (Sponsored)";

function isTvBoardPath(pathname: string | null) {
  if (!pathname) return false;
  return (
    pathname === "/tv" ||
    pathname === "/tv2" ||
    pathname.startsWith("/tv/") ||
    pathname.startsWith("/tv2/")
  );
}

export default function SixRedLeafTopBanner() {
  const pathname = usePathname();
  const srl = useSixRedLeafBannerConfig();
  if (isTvBoardPath(pathname) || !srl.visible) return null;

  return (
    <div className={styles.banner} data-sixredleaf-top-banner="">
      <a
        className={styles.link}
        href={srl.href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        aria-label={BANNER_ARIA_LABEL}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.desktopImage}
          src={srl.desktopImage ?? "/images/sixredleaf-delivery-desktop.webp"}
          alt={BANNER_ALT}
          width={1440}
          height={480}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.mobileImage}
          src={srl.mobileImage ?? "/images/sixredleaf-delivery-mobile.webp"}
          alt={BANNER_ALT}
          width={800}
          height={800}
        />
      </a>
    </div>
  );
}
