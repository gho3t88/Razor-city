import { t, activeLanguage, tf } from "@/lib/localization";
import { PRODUCT_IDS, PRODUCTS } from "@/game/content";
import { regionMarket } from "@/game/region-economy";
import { cityMapOf } from "@/game/city-map";
import { localizedMoney as money } from "@/lib/localization";
import type { GameState, ProductId } from "@/game/types";

export function inventoryRows(game: GameState) {
  const location = cityMapOf(game).locationId;
  const quote = regionMarket(game, location);
  return PRODUCT_IDS.map(product => {
    const units = game.stash[product] ?? 0;
    const price = quote.products[product].sell;
    const buyers = quote.products[product].buyers;
    return { product, units, price, buyers, potential: units * price, realizable: Math.min(units, buyers) * price };
  });
}

export function InventoryPanel({ game, close, openMarket }: { game: GameState; close: () => void; openMarket: (product: ProductId) => void }) {
  const rows = inventoryRows(game);
  const totalUnits = rows.reduce((n, r) => n + r.units, 0);
  const estimated = rows.reduce((n, r) => n + r.potential, 0);
  const realizable = rows.reduce((n, r) => n + r.realizable, 0);
  const location = game.districts.find(d => d.id === cityMapOf(game).locationId)?.name ?? "Current region";
  return <div className="inventory-backdrop" onClick={close}>
    <section role="dialog" aria-modal="true" aria-label={t("Your inventory")} className="inventory-dialog" onClick={e => e.stopPropagation()}>
      <header className="inventory-header"><div><small>{t("YOUR EMPIRE")}</small><h2>{t("Inventory")}</h2></div><button type="button" aria-label={t("Close inventory")} onClick={close}>✕</button></header>
      <div className="inventory-content">
        <div className="inventory-totals"><div><small>{t("ON HAND")}</small><strong>{totalUnits.toLocaleString(activeLanguage())} {t("units")}</strong></div><div><small>{t("ESTIMATED VALUE")}</small><strong>{money(estimated)}</strong></div></div>
        <p className="inventory-explain">{tf("Estimated using current sell prices in {location}. Actual proceeds depend on local demand and future prices. Cash on hand: {cash}.",{location,cash:money(game.cash)})}</p>
        <div className="inventory-grid">{rows.map(r => <article key={r.product} className="inventory-item">
          <div className="inventory-item-top"><h3>{PRODUCTS[r.product].name}</h3><strong>{r.units.toLocaleString(activeLanguage())} {t("units")}</strong></div>
          <p>{t("Sell price:")} <strong>{money(r.price)}/{t("unit")}</strong></p>
          <p>{t("Estimated value:")} <strong>{money(r.potential)}</strong></p>
          <p>{t("Local buyers:")} {r.buyers} · {t("Sellable now:")} {Math.min(r.units, r.buyers)}</p>
          <button type="button" onClick={() => openMarket(r.product)}>{t("Trade")} {PRODUCTS[r.product].name}</button>
        </article>)}</div>
        <p className="inventory-explain">{tf("Up to {cash} can be sold here at current quotes and buyer limits. Other regions may offer different prices.",{cash:money(realizable)})}</p>
      </div>
    </section>
  </div>;
}
