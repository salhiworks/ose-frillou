import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, canBuy, navigate, pictureProps, sectionProps, useCart, usePath, useSection, useStore, type CartLine, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';
import { allergensOf, sayAllergens } from './allergens.ts';
import { BOX, ROW, rowOf, rows, useFilling } from './filling.tsx';

export type Rich = { text: string; bold?: boolean; italic?: boolean; href?: string }[][];
export const RichText = ({ value }: { value: Rich }) => <>{value.map((spans, i) => <p key={i}>{spans.map((s, k) => {
  let node: ReactNode = s.text; if (s.bold) node = <strong>{node}</strong>; if (s.italic) node = <em>{node}</em>;
  return s.href ? <Link key={k} href={s.href}>{node}</Link> : <span key={k}>{node}</span>;
})}</p>)}</>;
export interface LinkValue { href: string; label?: string }
export interface Promises { order?: string; pause?: string; keep?: string; keepBiscuits?: string; gift?: string; returns?: string; kitchen?: string }
export const usePromises = () => useSection<Promises>('promises');
export const vars = (o: Record<string, string | number>) => o as CSSProperties;
export const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
export const picture = (v: unknown): Picture | null => (typeof v === 'object' && v !== null && typeof (v as Picture).url === 'string' ? (v as Picture) : null);
/** Long names get smaller letters instead of pushing the page around. */
export const lengthOf = (s: string) => (s.length > 32 ? 'long' : s.length > 15 ? 'mid' : '');

export const soldOut = (p: Product) => !p.variants.some(canBuy);
export const sizeText = (v: Variant | null | undefined): string | null => (!v ? null : v.options.length ? v.options.join(', ') : typeof v?.attributes.pieces === 'number' ? `${v.attributes.pieces} macarons` : typeof v.attributes.grams === 'number' ? `${v.attributes.grams} g` : null);
/** The picture of a size, when there is one: a box of twelve is shown with twelve. */
export const shotOf = (p: Product, v?: Variant | null) => p.media.find((m) => m.option && v?.options[p.options.findIndex((o) => o.name === m.option!.name)] === m.option.value) ?? p.media.find((m) => !m.option) ?? p.media[0];

/** €24 rather than €24.00 where there are no cents. The bag and the checkout keep them. */
export const round = (amount: string) => amount.replace(/[.,]0{2,3}(?=\D*$)/, '');
export function Price({ price, compareAt, from }: { price: number; compareAt?: number | null; from?: boolean }) {
  const { money } = useStore();
  return <span className="price">{from ? 'from ' : ''}{round(money(price))}{compareAt && compareAt > price ? <> <s><span className="sr">instead of </span>{round(money(compareAt))}</s></> : null}</span>;
}

/** What it contains, read from the ingredients. When that is not certain, it says so. */
export function useContains() { const { products } = useStore(); return (p: Product) => allergensOf(p, products); }
export function Contains({ p, className = 'has' }: { p: Product; className?: string }) {
  const list = useContains()(p);
  return <p className={className}>{list === null ? 'Allergens not listed yet: ask us before you order.' : list.length ? <>Contains {sayAllergens(list)}</> : 'No allergens in its ingredients.'}</p>;
}
/** The ingredients, with every allergen (a word in capitals) set in bold as on a pack. */
export const Ingredients = ({ value }: { value: string }) => <>{value.split(/((?<!\p{L})\p{Lu}[\p{Lu}\p{M}]{2,}(?!\p{L}))/u).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</>;
/** One line for several products together: the box being filled, the bag, an order. */
export function Together({ of, what }: { of: Product[]; what: string }) {
  const contains = useContains(), all = of.map(contains);
  if (!of.length) return null;
  return <p className="has">{all.some((x) => x === null) ? `Not every allergen in ${what.toLowerCase()} is listed yet: ask us before you order.` : <><b>{what} contains:</b> {sayAllergens([...new Set(all.flatMap((x) => x!))])}</>}</p>;
}

/** The lowest delivery price, and the subtotal from which it is free everywhere the shop sends to. */
export function useDelivery(): { from: number | null; free: number | null } {
  const { info } = useStore(), amounts = info.shipping.flatMap((z) => z.rates.map((r) => r.amount ?? Math.min(...(r.bands ?? []).map((b) => b.amount)))).filter(Number.isFinite), zones = info.shipping.map((z) => Math.min(...z.rates.map((r) => (r.amount === 0 ? 0 : r.freeOver ?? Infinity))));
  return { from: amounts.length ? Math.min(...amounts) : null, free: zones.length && zones.every(Number.isFinite) ? Math.max(...zones) : null };
}
/** "Delivery €5.90, free from €50", from the delivery settings. */
export function DeliveryLine() {
  const { from, free } = useDelivery(), { money } = useStore();
  if (from === null) return null;
  return <>{from === 0 || free === 0 ? 'Delivery is free' : <>Delivery <span className="price">{round(money(from))}</span>{free ? <>, free from <span className="price">{round(money(free))}</span></> : null}</>}</>;
}

/** Products in the order of the first screen, whatever order the database gives. */
export function useInOrder() {
  const { stand } = useSection<{ stand?: { product: string }[] }>('opening'), all = useStore().collection('all')?.products ?? [], at = new Map([...all.map((p, i) => [p.slug, i + 100] as const), ...(stand ?? []).map((x, i) => [x.product, i] as const)]);
  return (list: readonly Product[]) => [...list].sort((a, b) => (at.get(a.slug) ?? 999) - (at.get(b.slug) ?? 999));
}
/** Six macarons from above; without a picture of them, six in the flavour's own colour. */
export function RowPicture({ p, sizes }: { p: Product; sizes: string }) {
  const row = picture(p.attributes.row);
  return row ? <img {...pictureProps({ ...row, alt: '' }, { sizes })} /> : <span className="drawn" style={vars({ '--c': text(p.attributes.colour) ?? '#e6a4b4' })}>{Array.from({ length: ROW }, (_, i) => <i key={i} />)}</span>;
}
/** Puts a row of a flavour in the box. */
export function RowButton({ p }: { p: Product }) {
  const f = useFilling(), n = f.count(p), why = f.stop(p);
  return <button type="button" className={`pill${n ? ' on' : ''}`} disabled={Boolean(why)} aria-label={why ? `${p.title}: ${why}` : `Add a row of ${p.title}`} onClick={() => f.add(p)}>{why ?? 'Add a row'}{n && !why ? <b aria-hidden="true">{n}</b> : null}</button>;
}
/** The same, as a picture of the row. */
export function Strip({ p }: { p: Product }) {
  const f = useFilling(), n = f.count(p), why = f.stop(p);
  return <button type="button" className={`strip${n ? ' on' : ''}`} disabled={Boolean(why)} aria-label={why ? `${p.title}: ${why}` : `Add a row of ${p.title}`} onClick={() => f.add(p)}>
    <span className="six"><RowPicture p={p} sizes="(max-width: 900px) 50vw, 300px" /></span><span className="strip-t"><span>{p.title}</span>{why ? <small>{why}</small> : n ? <b aria-hidden="true">{n}</b> : <i aria-hidden="true">+</i>}</span></button>;
}
/** Adds one size of anything to the bag. */
export function AddButton({ p, v, className = 'pill', children }: { p: Product; v: Variant | undefined; className?: string; children?: ReactNode }) {
  const cart = useCart(), { info } = useStore(), open = info.acceptingOrders === 'open', size = v?.options.join(', ');
  if (!v || !canBuy(v) || !open) return <button type="button" className={className} disabled>{!open ? 'Orders are paused' : 'Sold out'}</button>;
  return <button type="button" className={className} aria-label={`Add to bag: ${p.title}${size ? `, ${size}` : ''}`} onClick={() => cart.add(v.id)}>{children ?? 'Add to bag'}</button>;
}

/** A macaron or a biscuit in a list of products. */
export function Card({ p, eager, sizes = '(max-width: 900px) 50vw, 25vw' }: { p: Product; eager?: boolean; sizes?: string }) {
  const row = rowOf(p), v = row ?? p.variants.find(canBuy) ?? p.variants[0], shot = p.media[0], size = row ? 'a row of six' : sizeText(v);
  return <li className="card"><Link href={`/products/${p.slug}`} className="im" tabIndex={-1} aria-hidden="true">{shot ? <img {...pictureProps({ ...shot, alt: '' }, { sizes, eager: Boolean(eager) })} /> : null}</Link>
    <h3><Link href={`/products/${p.slug}`}>{p.title}</Link></h3>{p.subtitle ? <p>{p.subtitle}</p> : null}<Contains p={p} />
    <div className="card-do">{v ? <p><Price price={v.price} compareAt={v.compareAt} />{size ? <small>{size}</small> : null}</p> : null}{row ? <RowButton p={p} /> : <AddButton p={p} v={v}>Add</AddButton>}</div></li>;
}
/** A gift box: choose the size on the card, and the picture shows that many. */
export function BoxCard({ p, eager }: { p: Product; eager?: boolean }) {
  const start = p.variants.findLast(canBuy) ?? p.variants[0], [id, setId] = useState(start?.id), v = p.variants.find((x) => x.id === id) ?? start, shot = shotOf(p, v), { money } = useStore();
  return <li className="card gift"><Link href={`/products/${p.slug}`} className="im" tabIndex={-1} aria-hidden="true">{shot ? <img key={shot.url} {...pictureProps({ ...shot, alt: '' }, { sizes: '(max-width: 900px) 100vw, 33vw', eager: Boolean(eager) })} /> : null}</Link>
    <h3><Link href={`/products/${p.slug}`}>{p.title}</Link></h3>{p.subtitle ? <p>{p.subtitle}</p> : null}<Contains p={p} />
    <div className="card-do">{p.variants.length > 1 && p.variants.length < 4 ? <div className="two-up" role="group" aria-label={`${p.title}: ${p.options[0]?.name ?? 'Size'}`}>{p.variants.map((x) => <button key={x.id} type="button" aria-pressed={x.id === v?.id} onClick={() => setId(x.id)}><span>{sizeText(x)}</span><span className="price">{round(money(x.price))}</span></button>)}</div>
      : v ? <p><Price price={v.price} compareAt={v.compareAt} />{sizeText(v) ? <small>{sizeText(v)}</small> : null}</p> : null}<AddButton p={p} v={v}>Add to bag</AddButton></div></li>;
}

/** Four small rows: what is in the box now. After four, the next box. */
function Peek() {
  const f = useFilling(), from = f.rows.length ? Math.floor((f.rows.length - 1) / BOX) * BOX : 0;
  return <span className="peek" aria-hidden="true">{[0, 1, 2, 3].map((i) => { const r = f.rows[from + i]; return <i key={i} className={r ? 'on' : ''}>{r ? <RowPicture key={r.product.id} p={r.product} sizes="160px" /> : null}</i>; })}</span>;
}
/** The bar at the bottom: the box, its price, and one button. An empty box shows itself only where it can be filled, and never over the heading. */
export function Bar({ home }: { home: boolean }) {
  const f = useFilling(), { money, info, products } = useStore(), n = f.rows.length, [near, setNear] = useState(false), first = products.find(rowOf);
  useEffect(() => {
    const end = home ? document.getElementById('box') : null; if (!end) return setNear(home);
    const look = () => { const r = end.getBoundingClientRect(); setNear(r.top < innerHeight * 0.3 && r.bottom > innerHeight * 0.4); };
    look(); addEventListener('scroll', look, { passive: true }); return () => removeEventListener('scroll', look);
  }, [home, products.length]);
  if (!first || info.acceptingOrders !== 'open' || (!n && !home)) return null;
  const boxes = Math.ceil(n / BOX), words = !n ? 'Four rows fill it' : n > BOX ? `${rows(n)}, ${boxes} boxes` : n === BOX ? 'Your box is full' : `${n} of ${BOX} rows`;
  return <aside className={`bar${n || near ? '' : ' away'}`} aria-label="The box you are filling" inert={!n && !near}>
    <Link href="/#box" className="bar-box" aria-label="Look into your box"><Peek /></Link>
    <p>{n ? <b className="price">{money(f.total)}</b> : <b>Pick a row</b>}<small>{home ? '' : 'Your box: '}{home ? words : words.charAt(0).toLowerCase() + words.slice(1)}</small></p>
    <button type="button" className="go" disabled={!n} onClick={f.toBag}>{home ? 'Add to bag' : 'Add the box'}</button></aside>;
}

export function Header({ onBag }: { onBag: () => void }) {
  const { info, mode } = useStore(), cart = useCart(), path = usePath(), { links } = useSection<{ links: { href: string; label: string }[] }>('header'), n = cart.ready ? cart.count : 0;
  const menu = useRef<HTMLDialogElement>(null), close = () => menu.current?.close();
  useEffect(() => { menu.current?.close(); }, [path]);
  const items = links.map((l) => <Link key={l.href} href={l.href} onClick={close}>{l.label}</Link>);
  return <>
    <a className="skip" href="#main">Skip to the page</a>
    <header className="top" {...sectionProps('header')}>
      <Link href="/" className={`wm${info.storeName.length > 14 ? ' long' : ''}${/\S{13,}/.test(info.storeName) ? ' long-word' : ''}`} aria-label={`${info.storeName}, home`}>{info.storeName}</Link>
      <nav aria-label="Main">{items}</nav>
      {mode === 'demo' ? <a className="owner" href="/admin/">Demo: owner’s side</a> : null}
      <a className="bagb" href="/cart" onClick={(e) => { if (path !== '/cart' && path !== '/checkout' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onBag(); } }}>Bag <b key={n}>{n}</b><span className="sr"> {n === 1 ? 'item' : 'items'}</span></a>
      <button type="button" className="m" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
    </header>
    <dialog ref={menu} className="menu" aria-label="Menu" onClick={(e) => { if (e.target === menu.current) close(); }}><div>
      <button type="button" className="x" onClick={close}>Close</button>
      <nav aria-label="Menu">{items}</nav>
      <p><Link href="/about" onClick={close}>About</Link><Link href="/returns" onClick={close}>Returns</Link>{mode === 'demo' ? <a href="/admin/">Demo: owner’s side</a> : null}</p>
    </div></dialog>
  </>;
}
export function Footer() {
  const { info, mode, collections } = useStore(), { line } = useSection<{ line?: string }>('footer');
  return <footer className="foot" {...sectionProps('footer')}>
    <div className="f"><p className={`wm ${lengthOf(info.storeName)}${/\S{13,}/.test(info.storeName) ? ' long-word' : ''}`}>{info.storeName}</p>
      <nav aria-label="Shop">{collections.slice(0, 6).map((c) => <Link key={c.slug} href={`/collections/${c.slug}`}>{c.title}</Link>)}</nav>
      <nav aria-label="Help"><Link href="/allergens">Allergens</Link><Link href="/delivery">Delivery</Link><Link href="/returns">Returns</Link><Link href="/about">About</Link></nav>
      <address>{line ? <p>{line}</p> : null}{info.contactEmail ? <a href={`mailto:${info.contactEmail}`}>{info.contactEmail}</a> : null}{info.contactPhone ? <a href={`tel:${info.contactPhone}`}>{info.contactPhone}</a> : null}{info.pickup?.address ? <span>{info.pickup.address}</span> : null}</address></div>
    <p className="legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>{mode === 'demo' ? <span>This is a demo shop with a made-up brand. Its pictures are generated, and its ingredients and allergens are samples. Nothing is for sale.</span> : null}</p>
  </footer>;
}

/** Rows of macarons in the bag, and the boxes they travel in. */
export function Travel({ lines }: { lines: readonly CartLine[] }) {
  const words = useSection<Record<string, string | undefined>>('packing');
  const n = lines.reduce((sum, l) => (l.product.productType === 'macaron' && typeof l.variant.attributes.pieces === 'number' ? sum + (l.variant.attributes.pieces / ROW) * l.quantity : sum), 0);
  if (!Number.isInteger(n) || n < 1) return null;
  const what = words[['', 'one', 'two', 'three', 'four'][n] ?? 'more'];
  return what ? <p className="travel"><b>{rows(n)} of macarons.</b> {what}</p> : null;
}
export function BagLines({ onLeave }: { onLeave?: () => void }) {
  const cart = useCart(), { money } = useStore();
  return <ul className="ls">{cart.lines.map((l) => { const shot = shotOf(l.product, l.variant), name = l.product.title, size = sizeText(l.variant), full = [name, size].filter(Boolean).join(', '); return <li key={l.variantId} className="li">
    {shot ? <Link className="thumb" href={`/products/${l.product.slug}`} onClick={onLeave} tabIndex={-1} aria-hidden="true"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '120px' })} loading="eager" /></Link> : <span />}
    <div className="n"><div className="n-top"><Link href={`/products/${l.product.slug}`} onClick={onLeave}>{name}</Link><span className="price">{money(l.amount)}</span></div>{size ? <p>{size}</p> : null}<Contains p={l.product} />
      <div className="n-do"><span className="st"><button type="button" aria-label={`One less: ${full}`} onClick={() => cart.setQuantity(l.variantId, l.quantity - 1)}>−</button><output aria-label="Quantity">{l.quantity}</output><button type="button" aria-label={`One more: ${full}`} disabled={l.quantity >= l.max} onClick={() => cart.setQuantity(l.variantId, l.quantity + 1)}>+</button></span><button type="button" className="quiet" onClick={() => cart.remove(l.variantId)}>Remove<span className="sr"> {full}</span></button></div>
      {l.problem ? <p className="wrong">{l.problem === 'sold_out' ? 'Sold out since you added it. Remove it to go on.' : `Only ${l.max} left. Lower the number to go on.`}</p> : null}</div></li>; })}</ul>;
}
/** Rows still in the box when the bag is opened: easy to forget, so the bag says so. */
export function StillInBox() {
  const f = useFilling(); if (!f.rows.length) return null;
  return <div className="still"><Peek /><p>{rows(f.rows.length)} still in the box you are filling</p><button type="button" className="pill" onClick={f.toBag}>Add {f.rows.length === 1 ? 'it' : 'them'}</button></div>;
}
export function BagSum({ children }: { children: ReactNode }) {
  const cart = useCart(), { money, info } = useStore(), { free } = useDelivery(), left = free === null ? 0 : free - cart.subtotal, { kitchen, order } = usePromises();
  return <div className="sum">
    <Travel lines={cart.lines} /><Together of={cart.lines.map((l) => l.product)} what="This bag" />{kitchen ? <details><summary>Traces</summary><p>{kitchen}</p></details> : null}
    <p className="tot"><span>Subtotal</span><span className="price">{money(cart.subtotal)}</span></p>
    <p className="fine">{free !== null && left <= 0 ? 'Delivery is free. ' : free !== null ? <><span className="price">{round(money(left))}</span> more and delivery is free. </> : 'Delivery is added at the checkout. '}{info.tax.enabled && info.tax.pricesIncludeTax ? `${info.tax.label} is included. ` : ''}{order}</p>{children}</div>;
}
export function Bag({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), cart = useCart(), { info } = useStore(), blocked = cart.lines.some((l) => l.problem) || info.acceptingOrders !== 'open';
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} className="bag" aria-labelledby="bag-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}><div className="bg">
    <div className="bg-top"><h2 id="bag-title">{cart.count ? 'Your bag' : 'Empty bag'}</h2><button type="button" className="x" onClick={onClose}>Close</button></div>
    {cart.count ? <><div className="bg-mid"><BagLines onLeave={onClose} /><StillInBox /></div><BagSum><button type="button" className="go" disabled={blocked} onClick={() => { onClose(); navigate('/checkout'); }}>Go to checkout</button></BagSum></>
      : <div className="em"><StillInBox /><p>Nothing in here yet.</p><Link className="go" href="/#box" onClick={onClose}>Fill a box</Link></div>}
  </div></dialog>;
}

