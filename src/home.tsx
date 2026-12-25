import { useEffect, useRef, useState } from 'react';
import { Link, pictureCopies, pictureProps, sectionProps, useHead, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product } from '@profitstudio/online-store-engine';
import { BOX, MOST, rowOf, rows, useFilling } from './filling.tsx';
import { AddButton, BoxCard, Card, Contains, DeliveryLine, Price, RowButton, RowPicture, Strip, useInOrder, Together, lengthOf, picture, round, soldOut, text, useDelivery, usePromises, vars } from './parts.tsx';

const known = <T,>(list: (T | undefined)[]) => list.filter((x): x is T => Boolean(x));
/** Where the four rows lie in the picture of the empty box, in percent: from the top, and how high. */
const SLOTS = [[10.38, 16.45], [28.19, 16.52], [46.06, 16.92], [64.4, 16.92]] as const;
const EMPTY: Picture = { url: '/pictures/empty-box-1690.webp', alt: '', width: 1690, height: 1483 };

/** The first screen: every flavour stands in the picture, with its own button under it (or beside it, in the tower). */
function Opening() {
  const o = useSection<{ title: string; line?: string; wide?: Picture; tall?: Picture; stand?: { product: string; across?: number; down?: number }[] }>('opening');
  const { product, products, money } = useStore(), f = useFilling(), wide = picture(o.wide), tall = picture(o.tall);
  const placed = (o.stand ?? []).flatMap((s) => { const p = product(s.product); return p ? [{ p, x: s.across ?? 50, y: s.down ?? 50 }] : []; });
  const prices = products.flatMap((p) => { const v = rowOf(p); return v ? [v.price] : []; }), low = prices.length ? Math.min(...prices) : null;
  return <section className={`open${wide && tall ? '' : ' bare'}`} {...sectionProps('opening')}>
    <h1 className={lengthOf(o.title) === 'long' ? 'long' : ''}>{o.title}</h1>
    <p className="deal">{low !== null ? <><span className="price">{new Set(prices).size > 1 ? 'From ' : ''}{round(money(low))}</span> a row of six. </> : null}{o.line}</p>
    <div className="stand">
      {wide && tall ? <picture><source media="(max-width: 900px)" srcSet={pictureCopies(tall.url).map((c) => `${c.url} ${c.width}w`).join(', ')} sizes="310px" /><img {...pictureProps(wide, { sizes: '100vw', eager: true })} /></picture> : null}
      {placed.length ? <ul>{placed.map(({ p, x, y }) => { const n = f.count(p), why = f.stop(p); return <li key={p.id} style={vars({ '--x': `${x}%`, '--y': `${y}%` })}>
        {wide && tall ? null : p.media[0] ? <img {...pictureProps({ ...p.media[0], alt: '' }, { sizes: '(max-width: 900px) 120px, 10vw' })} /> : null}
        <button type="button" className={n ? 'on' : ''} disabled={Boolean(why)} aria-label={why ? `${p.title}: ${why}` : `Add a row of ${p.title}`} onClick={() => f.add(p)}><span className="name">{p.title}{why ? <small>{why}</small> : null}</span><span className="plus" aria-hidden="true">{n || '+'}</span></button></li>; })}</ul> : null}
    </div>
  </section>;
}

/** The box, seen from above. Rows go in from the list and come out again with their own button. */
function Stage({ room }: { room: string }) {
  const f = useFilling(), n = f.rows.length, boxes = Math.max(1, Math.ceil(n / BOX)), [at, setAt] = useState(0), box = Math.min(at, boxes - 1), hold = useRef<HTMLDivElement>(null), before = useRef(n), refocus = useRef<number | null>(null);
  // Show the box that just changed.
  useEffect(() => { if (n > before.current) setAt(Math.floor((n - 1) / BOX)); before.current = n; }, [n]);
  // The button that took a row out is gone with its row: the next one takes its place, so a keyboard keeps its spot.
  useEffect(() => { if (refocus.current === null) return; const all = hold.current?.querySelectorAll<HTMLElement>('.take') ?? []; (all[Math.min(refocus.current, all.length - 1)] ?? hold.current)?.focus(); refocus.current = null; }, [n]);
  return <div className="stage-side">
    <div className="stage" ref={hold} tabIndex={-1} role="group" aria-label={`Box ${box + 1}: ${rows(Math.max(0, Math.min(BOX, n - box * BOX)))} of ${BOX}`}>
      <img {...pictureProps(EMPTY, { sizes: '(max-width: 900px) 100vw, 56vw' })} />
      {SLOTS.map(([top, height], i) => { const k = box * BOX + i, r = f.rows[k]; return <div key={r ? `${k}-${r.product.id}` : `empty-${i}`} className={r ? 'slot full' : 'slot'} style={vars({ '--t': `${top}%`, '--h': `${height}%` })}>
        {r ? <><RowPicture p={r.product} sizes="(max-width: 900px) 70vw, 40vw" /><button type="button" className="take" aria-label={`Take out ${r.product.title}, row ${i + 1}`} onClick={() => { refocus.current = i; f.take(k); }}><span aria-hidden="true">×</span></button></> : k === n ? <span className="room">{room}</span> : null}</div>; })}
    </div>
    {boxes > 1 ? <div className="which" role="group" aria-label="Which box">{Array.from({ length: boxes }, (_, i) => <button key={i} type="button" aria-pressed={i === box} onClick={() => setAt(i)}>Box {i + 1}</button>)}</div> : null}
  </div>;
}
function Fill() {
  const s = useSection<{ title: string; body?: string; room?: string }>('fill'), { products } = useStore(), f = useFilling(), flavours = useInOrder()(products.filter(rowOf)), inside = [...new Map(f.rows.map((r) => [r.product.id, r.product])).values()];
  if (!flavours.length) return null;
  return <section className="fill" id="box" {...sectionProps('fill')}>
    <div className="fill-t"><h2>{s.title}</h2>{s.body ? <p>{s.body}</p> : null}</div>
    <Stage room={s.room ?? 'Empty row'} />
    <div className="pick"><ul>{flavours.map((p) => <li key={p.id}><Strip p={p} /></li>)}</ul>
      <div className="so-far">{inside.length ? <Together of={inside} what="This box" /> : <p className="has">Every macaron contains nuts and egg. What else is in your box appears here. <Link href="/allergens">All allergens</Link></p>}</div></div>
  </section>;
}

/** A small drawing of the boxes that so many rows travel in: four to a box, three with a gap, one and two in boxes of their own size. */
function Drawn({ n, now }: { n: number; now: string[] }) {
  const boxes = Array.from({ length: Math.ceil(n / BOX) }, (_, b) => Math.min(BOX, n - b * BOX));
  return <span className="draw" aria-hidden="true">{boxes.map((r, b) => <span key={b}>{Array.from({ length: r === 3 ? BOX : r }, (_, i) => (i < r ? <i key={i} style={vars({ '--c': now[b * BOX + i] ?? '#f9c1cb' })} /> : <i key={i} className="gap" />))}</span>)}</span>;
}
function Packing() {
  const s = useSection<{ title: string; one?: string; two?: string; three?: string; four?: string; more?: string }>('packing'), { products, money } = useStore(), { from, free } = useDelivery(), f = useFilling();
  const prices = products.flatMap((p) => { const v = rowOf(p); return v ? [v.price] : []; }); if (!prices.length) return null;
  const one = Math.min(...prices), n = f.rows.length, colours = f.rows.map((r) => text(r.product.attributes.colour) ?? '#f9c1cb');
  return <section className="packing" {...sectionProps('packing')}><h2>{s.title}</h2><ol>{([['One row', s.one], ['Two rows', s.two], ['Three rows', s.three], ['Four rows', s.four], [n > 5 ? rows(n) : 'Five rows', s.more]] as const).map(([name, words], i) => { const k = i === 4 ? Math.max(5, n) : i + 1, price = one * k, now = k === n; return <li key={i} className={now ? 'now' : ''}>
    <Drawn n={k} now={now ? colours : []} /><div><h3>{name} <span className="price">{round(money(price))}</span></h3>{words ? <p>{words}</p> : null}{from !== null ? <p className="send">{free !== null && price >= free ? 'Free delivery' : from === 0 ? 'Free delivery' : <>plus <span className="price">{money(from)}</span> delivery</>}</p> : null}</div></li>; })}</ol>
    <p className="fine">At {round(money(one))} a row. More than {MOST} rows? Add the first {MOST} to your bag and start another box.</p></section>;
}

function Gifts() {
  const s = useSection<{ title: string; body?: string; first?: string; picture?: Picture; products?: string[] }>('gifts'), { product } = useStore(), first = s.first ? product(s.first) : undefined, wide = picture(s.picture) ?? first?.media[0], v = first?.variants[0], more = known((s.products ?? []).map(product));
  if (!first && !more.length) return null;
  return <section className="sec" {...sectionProps('gifts')}><h2>{s.title}</h2>{s.body ? <p className="lead">{s.body}</p> : null}
    {first && v ? <article className="ten"><div className="ten-t"><div><h3><Link href={`/products/${first.slug}`}>{first.title}</Link></h3><p>{first.subtitle}</p><Contains p={first} /></div><Price price={v.price} compareAt={v.compareAt} /><AddButton p={first} v={v} className="go">Add to bag</AddButton></div>{wide ? <Link href={`/products/${first.slug}`} tabIndex={-1} aria-hidden="true"><img {...pictureProps({ ...wide, alt: '' } as Picture, { sizes: '100vw' })} /></Link> : null}</article> : null}
    {more.length ? <ul className={`cards of-box${more.length > 1 ? ' slide' : ''}`}>{more.map((p) => (p.productType === 'box' ? <BoxCard key={p.id} p={p} /> : <Card key={p.id} p={p} />))}</ul> : null}</section>;
}

/** One flavour: its picture, what it tastes of, what is in it, and a button. */
function Taste({ p }: { p: Product }) {
  const v = rowOf(p) ?? p.variants[0], shot = p.media[0];
  return <li className="taste"><Link href={`/products/${p.slug}`} className="im" tabIndex={-1} aria-hidden="true">{shot ? <img {...pictureProps({ ...shot, alt: '' }, { sizes: '(max-width: 900px) 42vw, 24vw' })} /> : null}</Link>
    <div><h3><Link href={`/products/${p.slug}`}>{p.title}</Link></h3>{p.subtitle ? <p>{p.subtitle}</p> : null}<Contains p={p} /><div className="taste-do">{rowOf(p) ? <RowButton p={p} /> : <AddButton p={p} v={v} />}{v ? <Price price={v.price} compareAt={v.compareAt} /> : null}</div></div></li>;
}
function Tastes() {
  const s = useSection<{ title: string; body?: string; products?: string[] }>('tastes'), { product } = useStore(), list = known((s.products ?? []).map(product));
  return list.length ? <section className="sec" {...sectionProps('tastes')}><h2>{s.title}</h2>{s.body ? <p className="lead">{s.body} <Link href="/allergens">All allergens in one table</Link></p> : null}<ul className="tastes">{list.map((p) => <Taste key={p.id} p={p} />)}</ul></section> : null;
}

function NextDay() {
  const s = useSection<{ title: string; picture?: Picture; keep?: string; gift?: string }>('nextday'), r = usePromises(), shot = picture(s.picture);
  return <section className="next" {...sectionProps('nextday')}><div className="next-in">{shot ? <img {...pictureProps(shot, { sizes: '100vw' })} /> : null}<div className="next-t"><h2>{s.title}</h2>{r.order ? <p>{r.order}</p> : null}{r.pause ? <p>{r.pause}</p> : null}</div></div>
    <div className="facts">{r.keep ? <div><h3>{s.keep}</h3><p>{r.keep}</p></div> : null}<div><h3>To your door</h3><p><DeliveryLine />. Or collect it from us for nothing.</p></div>{r.gift ? <div><h3>{s.gift}</h3><p>{r.gift} Write your message for the card at the checkout.</p></div> : null}</div></section>;
}
function Cupboard() {
  const s = useSection<{ title: string; body?: string; products?: string[] }>('cupboard'), { product } = useStore(), list = known((s.products ?? []).map(product));
  return list.length ? <section className="sec" {...sectionProps('cupboard')}><h2>{s.title}</h2>{s.body ? <p className="lead">{s.body}</p> : null}<ul className="cards of-biscuit">{list.map((p) => <Card key={p.id} p={p} />)}</ul></section> : null;
}

export function Home() {
  const { info, products } = useStore(), o = useSection<{ title: string; wide?: Picture }>('opening');
  useHead({ title: `${info.storeName}: macarons by the row`, description: `${o.title}. Fill a box row by row, six macarons of one flavour to a row.`, image: o.wide?.url ?? null });
  return <><Opening />{products.length && !products.every(soldOut) ? null : <p className="none">{products.length ? 'Everything is sold out today.' : 'The counter is empty. New macarons are on their way.'}</p>}<Fill /><Packing /><Gifts /><Tastes /><NextDay /><Cupboard /></>;
}

