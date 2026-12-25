// The box the shopper is filling: rows of six, one flavour each. The first
// screen, the box below it, the list of flavours and the bar at the bottom all
// show this one state. It holds no prices: a row is an ordinary product size
// (the one with six macarons), and "Add to bag" adds those sizes.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { canBuy, useCart, useStore } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';

export const ROW = 6, BOX = 4, MOST = 12;
/** The size of a macaron that fills one row, if it has one. */
export const rowOf = (p: Product): Variant | undefined => (p.productType === 'macaron' ? p.variants.find((v) => v.attributes.pieces === ROW) : undefined);
export const rows = (n: number) => `${n} ${n === 1 ? 'row' : 'rows'}`;

interface Filling {
  rows: { product: Product; variant: Variant }[];
  total: number;
  /** What just happened, for people who listen to the page. */
  said: string;
  count: (p: Product) => number;
  /** Why another row of this flavour does not fit, or null when it does. */
  stop: (p: Product) => string | null;
  add: (p: Product) => void;
  take: (index: number) => void;
  toBag: () => void;
}
const Context = createContext<Filling | null>(null);
const KEY = 'frillou-box';
const read = (): string[] => { try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, MOST) : []; } catch { return []; } };

export function FillingProvider({ children }: { children: ReactNode }) {
  const { product, money, info } = useStore(), cart = useCart(), [slugs, setSlugs] = useState<string[]>([]), [said, setSaid] = useState('');
  useEffect(() => { setSlugs(read()); }, []);
  const save = useCallback((next: string[]) => { setSlugs(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* a private window: the box lives as long as the page */ } }, []);
  const value = useMemo<Filling>(() => {
    // A flavour that sold out or left the shop leaves the box.
    const list = slugs.flatMap((slug) => { const p = product(slug), v = p && rowOf(p); return p && v && canBuy(v) ? [{ product: p, variant: v }] : []; });
    const total = list.reduce((n, r) => n + r.variant.price, 0), count = (p: Product) => list.filter((r) => r.product.id === p.id).length;
    const stop = (p: Product) => {
      const v = rowOf(p); if (!v || !canBuy(v)) return 'Sold out';
      if (info.acceptingOrders !== 'open') return 'Orders are paused';
      if (list.length >= MOST) return `That is ${MOST} rows, the most at once`;
      const left = v.availability.quantity, inBag = cart.lines.find((l) => l.variantId === v.id)?.quantity ?? 0;
      return typeof left === 'number' && count(p) + inBag >= left ? `No more ${p.title} left` : null;
    };
    const sum = (n: number, amount: number) => `${rows(n)}, ${money(amount)}.`;
    return {
      rows: list, total, said, count, stop,
      add: (p) => {
        const why = stop(p); if (why) return setSaid(why);
        const n = list.length + 1; save([...list.map((r) => r.product.slug), p.slug]);
        setSaid(`${p.title} added. ${sum(n, total + rowOf(p)!.price)}${n % BOX === 0 ? ' The box is full.' : ''}`);
      },
      take: (index) => {
        const gone = list[index]; if (!gone) return;
        save(list.filter((_, i) => i !== index).map((r) => r.product.slug));
        setSaid(`${gone.product.title} taken out. ${list.length === 1 ? 'The box is empty.' : sum(list.length - 1, total - gone.variant.price)}`);
      },
      toBag: () => {
        for (const id of new Set(list.map((r) => r.variant.id))) cart.add(id, list.filter((r) => r.variant.id === id).length);
        save([]); setSaid(`${rows(list.length)} in your bag.`);
      },
    };
  }, [slugs, said, product, money, info.acceptingOrders, cart, save]);
  return <Context.Provider value={value}>{children}<p className="sr" role="status">{said}</p></Context.Provider>;
}
export const useFilling = () => { const f = useContext(Context); if (!f) throw new Error('useFilling needs a <FillingProvider> above it.'); return f; };
