import Link from "next/link";
import SafeImage from "./SafeImage";
import { getItemPriceDisplay } from "../lib/itemPricing";
import type { ItemProduct } from "../lib/products";
import styles from "./AuthorityLanding.module.css";

export default function CigaretteLiveShelf({ items }: { items: ItemProduct[] }) {
  return (
    <>
      <section className={styles.packsNote} aria-labelledby="packs-cartons-heading">
        <h2 id="packs-cartons-heading">Packs &amp; Cartons Only</h2>
        <p>
          Cigarette availability at Native Medicine Garden is packs and cartons only.
          Adults 19+ need valid photo ID. Live stock and pricing update from the store menu
          for the Gerrard &amp; Bay counter at 76 Gerrard St W, downtown Toronto.
        </p>
      </section>
      <section className={styles.shelf} aria-labelledby="live-cigarette-grid-heading">
        <h2 id="live-cigarette-grid-heading">Live cigarette packs and cartons</h2>
        <p>
          These cards come from the current Native Medicine Garden cigarette menu.
          Open a listing for the product page, or browse the full category if you want every shelf item together.
        </p>
        {items.length > 0 ? (
          <div className={styles.productGrid}>
            {items.map((item) => {
              const itemPrice = getItemPriceDisplay(item.price, item.sku);
              return (
                <Link key={item.sku} href={`/item/${item.slug}`} className={styles.productCard}>
                  <span className={styles.productMedia}>
                    {item.image ? (
                      <SafeImage src={item.image} alt={item.name} loading="lazy" />
                    ) : (
                      <span aria-hidden="true">{item.name[0]}</span>
                    )}
                  </span>
                  <strong className={styles.productName}>{item.name}</strong>
                  {itemPrice.display ? <span className={styles.productPrice}>{itemPrice.display}</span> : null}
                </Link>
              );
            })}
          </div>
        ) : (
          <p className={styles.emptyShelf}>
            The live cigarette shelf is empty right now.{" "}
            <Link href="/items/cigarettes">Open the cigarette menu</Link> for the latest packs and cartons.
          </p>
        )}
      </section>
    </>
  );
}
