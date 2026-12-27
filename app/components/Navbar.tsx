"use client";

import { filterCigaretteEntries } from "../lib/siteConfig";
import { useCigaretteState } from "./CigaretteStateProvider";

import CohortDeliveryActions from "./CohortDeliveryActions";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import styles from "./Navbar.module.css";
import FlowerBogoStrip from "./FlowerBogoStrip";
import SixRedLeafTopBanner from "./SixRedLeafTopBanner";

const ALL_LINKS: { href: string; label: string; featured?: boolean }[] = [
  { href: "/exotic-weed", label: "Exotic Weed" },
  { href: "/premium-weed", label: "Premium Weed" },
  { href: "/aaa-weed", label: "AAA+ Weed" },
  { href: "/aa-weed", label: "AA Weed" },
  { href: "/budget-weed", label: "Budget Weed" },
  { href: "/items/edibles", label: "Edibles" },
  { href: "/items/prerolls", label: "Pre-Rolls" },
  { href: "/items/vapes", label: "Nic Vape" },
  { href: "/items/vape-disposables", label: "THC Vape" },
  { href: "/items/concentrates", label: "Concentrates" },
  { href: "/items/magic", label: "Magic Stuff" },
  { href: "/items/cigarettes", label: "Cigarettes" },
  { href: "/items/add-ons", label: "Accessories" },
  { href: "/weed-delivery-toronto", label: "WEED DELIVERY" },
    { href: "/careers/budtender", label: "Join Team", featured: true },

  { href: "/faq", label: "FAQ" },
  { href: "/visit", label: "Visit" },
  { href: "/weed-resources", label: "Weed Resources" },
  { href: "/guides", label: "Guides" },
];

export default function Navbar() {
  const pathname = usePathname();
  const showCigarettes = useCigaretteState().web;
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const [canAdvance, setCanAdvance] = useState(false);
  const updateScrollState = useCallback(() => { const scrollBar = scrollBarRef.current; if (!scrollBar) return; setCanAdvance(scrollBar.scrollWidth - scrollBar.clientWidth - scrollBar.scrollLeft > 2); }, []);
  useEffect(() => { const scrollBar = scrollBarRef.current; if (!scrollBar) return; updateScrollState(); scrollBar.addEventListener("scroll", updateScrollState, { passive: true }); window.addEventListener("resize", updateScrollState); const resizeObserver = new ResizeObserver(updateScrollState); resizeObserver.observe(scrollBar); if (scrollBar.firstElementChild) resizeObserver.observe(scrollBar.firstElementChild); return () => { scrollBar.removeEventListener("scroll", updateScrollState); window.removeEventListener("resize", updateScrollState); resizeObserver.disconnect(); }; }, [pathname, updateScrollState]);
  const advanceScrollBar = () => { const scrollBar = scrollBarRef.current; if (!scrollBar) return; const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; scrollBar.scrollBy({ left: Math.max(180, scrollBar.clientWidth * 0.75), behavior: reduceMotion ? "auto" : "smooth" }); };

  return (
    <>
    <nav className={styles.navbar} id="main-nav">
      {/* Top bar — logo + open now */}
      <div className={styles.topBar}>
        <Link href="/" className={styles.logo} aria-label="NATIVE MEDICINE GARDEN CANNABIS DISPENSARY" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
          <img src="/storeFavicon.webp" alt="Native Medicine Garden Logo" style={{ height: "30px", width: "30px", objectFit: "contain", borderRadius: "4px" }} />
          <span className={styles.brandName} style={{
            fontFamily: "var(--font-display)",
            fontWeight: 900,
            fontSize: "18px",
            letterSpacing: "0.04em",
            color: "white",
            textShadow: "0 0 12px rgba(255,255,255,0.2)"
          }}>
            NATIVE MEDICINE GARDEN CANNABIS DISPENSARY
          </span>
        </Link>
        <div className={styles.topBarRight}>
          <Link href="/weed-delivery-toronto" className={styles.gamesBtn}>
            WEED DELIVERY
          </Link>
          <span className={styles.open}>
            <span className={styles.dot}></span>
            Open Now
          </span>
        </div>
      </div>

      {/* Scrollable link bar */}
      <div className={styles.scrollShell}>
        <div ref={scrollBarRef} id="store-menu-scrollbar" className={styles.scrollBar}>
          <div className={styles.scrollInner}>
          {(showCigarettes ? ALL_LINKS : ALL_LINKS.flatMap((link) => link.href === "/items/cigarettes" ? [{ ...link, label: "Backwoods" }] : filterCigaretteEntries([link]))).map((link) => {
            const isActive = pathname === link.href;
            const cigaretteMarker = showCigarettes && link.href === "/items/cigarettes";
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.pill} ${link.featured ? styles.pillHiring : ""} ${isActive ? styles.pillActive : ""}`}
                {...(cigaretteMarker ? { "data-cig-marker": "" } : {})}
              >
                {link.label}
              </Link>
            );
          })}
          </div>
        </div>
        {canAdvance && <button type="button" className={styles.scrollAdvance} aria-label="Show more navigation links" aria-controls="store-menu-scrollbar" onClick={advanceScrollBar}><span aria-hidden="true">›</span></button>}
      </div>
      <CohortDeliveryActions />
      {pathname !== "/" ? <FlowerBogoStrip /> : null}
    </nav>
    <SixRedLeafTopBanner />
    </>
  );
}
