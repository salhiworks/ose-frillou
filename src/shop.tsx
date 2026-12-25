// Collections and products.
import { useState } from 'react';
import { Link, canBuy, pictureProps, productJsonLd, useCart, useHead, useStore, useVariant } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';
import { insideOf, sayAllergens } from './allergens.ts';
import { ROW, rowOf } from './filling.tsx';
import { BoxCard, Card, Contains, DeliveryLine, Ingredients, Price, RowButton, RowPicture, lengthOf, picture, round, sizeText, soldOut, text, useContains, useInOrder, usePromises } from './parts.tsx';

const GROUPS = [['macaron', 'Macarons, by the row'], ['box', 'Gift boxes'], ['biscuit', 'Biscuits']] as const;

export function Collection({ slug }: { slug: string }) {
  const { collection, collections, info, settled } = useStore(), found = collection(slug), contains = useContains(), [without, setWithout] = useState<string[]>([]);
  useHead({ title: found ? `${found.collection.title} | ${info.storeName}` : 'Not found', description: found?.collection.description ?? null, noindex: !found, image: found?.products[0]?.media[0]?.url ?? null });
  if (!found) return <Missing waiting={!settled} />;
  const lists = found.products.map((p) => ({ p, has: contains(p) }));
  // Only what tells these products apart: an allergen that is in all of them would leave nothing.
  const offered = [...new Set(lists.flatMap((x) => x.has ?? []))].filter((a) => lists.some((x) => x.has && !x.has.includes(a)));
  const list = lists.filter((x) => !without.length || (x.has && !without.some((a) => x.has!.includes(a)))).map((x) => x.p);
  const groups = GROUPS.map(([type, name]) => ({ type, name, of: list.filter((p) => p.productType === type) })).filter((g) => g.of.length);
  return <section className="sh"><h1 className={lengthOf(found.collection.title)}>{found.collection.title}</h1>{found.collection.description ? <p className="lead">{found.collection.description}</p> : null}
    <nav className="tabs" aria-label="Categories">{collections.map((c) => <Link key={c.slug} href={`/collections/${c.slug}`} aria-current={c.slug === slug ? 'page' : undefined}>{c.title}</Link>)}</nav>
    {offered.length ? <div className="without" role="group" aria-label="Hide everything that contains"><span aria-hidden="true">Without</span>{offered.map((a) => <button key={a} type="button" aria-pressed={without.includes(a)} onClick={() => setWithout((w) => (w.includes(a) ? w.filter((x) => x !== a) : [...w, a]))}>{a}</button>)}
      <p role="status">{without.length ? `${list.length} without ${sayAllergens(without)} in the recipe. Traces are still possible.` : ''}</p></div> : null}
    {groups.map((g, k) => <div key={g.type} className={groups.length > 1 ? 'group' : 'group only'}><h2 className={groups.length > 1 ? '' : 'sr'}>{g.name}</h2><ul className={`cards of-${g.type}`}>{g.of.map((p, i) => (p.productType === 'box' ? <BoxCard key={p.id} p={p} eager={k === 0 && i < 2} /> : <Card key={p.id} p={p} eager={k === 0 && i < 3} />))}</ul></div>)}
    {list.length ? null : <div className="em"><p>{found.products.length ? 'Nothing here is made without that.' : 'Nothing here yet.'}</p>{found.products.length ? <button type="button" className="go" onClick={() => setWithout([])}>Show everything again</button> : <Link className="go" href="/">Back to the start</Link>}</div>}</section>;
}

export function ProductPage({ slug }: { slug: string }) {
  const { product, settled } = useStore(), p = product(slug);
  return p ? <Detail key={p.id} p={p} /> : <Missing waiting={!settled} />;
}

/** What one size looks like on its button: as many rows as it holds, its price, and for biscuits the price per 100 g. */
function Size({ p, v, value }: { p: Product; v: Variant | undefined; value: string }) {
  const { money } = useStore(), n = p.productType === 'macaron' && typeof v?.attributes.pieces === 'number' ? v.attributes.pieces / ROW : 0, grams = v?.attributes.grams;
  return <>{Number.isInteger(n) && n > 0 && n <= 4 ? <span className="rows" aria-hidden="true">{Array.from({ length: n }, (_, i) => <span key={i}><RowPicture p={p} sizes="180px" /></span>)}</span> : null}
    <b>{value}</b>{v ? <span className="price">{round(money(v.price))}</span> : null}{v && typeof grams === 'number' && grams > 0 ? <small><span className="price">{money(Math.round((v.price * 100) / grams))}</span> per 100 g</small> : null}</>;
}

function Detail({ p }: { p: Product }) {
  const { info, products, product } = useStore(), cart = useCart(), r = usePromises(), inOrder = useInOrder(), choice = useVariant(p, { preselect: p.options.map((o) => o.name) });
  useHead({ title: p.seo.title ?? `${p.title} | ${info.storeName}`, description: p.seo.description ?? p.description, image: p.media[0]?.url ?? null, jsonLd: productJsonLd(p, { url: `/products/${p.slug}`, currency: info.currency!, brand: info.storeName }) });
  const open = info.acceptingOrders === 'open', v = choice.variant, gone = soldOut(p), buyable = open && Boolean(v && canBuy(v)), [first, ...others] = choice.media;
  const words = !open ? 'Orders are paused' : gone ? 'Sold out' : v && !canBuy(v) ? 'This size is sold out' : 'Add to bag', cut = picture(p.attributes.cut), full = text(p.attributes.ingredients), bite = text(p.attributes.bite), biscuit = p.productType === 'biscuit';
  const inside = insideOf(p).flatMap((s) => { const x = product(s); return x ? [x] : []; }), pieces = typeof v?.attributes.pieces === 'number' ? v.attributes.pieces : 0, each = inside.length && pieces % inside.length === 0 ? pieces / inside.length : 0;
  const related = inOrder(products).filter((x) => x.id !== p.id && x.productType === p.productType && !soldOut(x)).slice(0, 4), alone = p.options.length === 1, keep = biscuit ? r.keepBiscuits : r.keep;
  // The pictures of one size belong to that size only; the general ones follow below.
  const more = others.filter((m) => !m.option);
  return <>
    <article className={`prod is-${p.productType}`}>
      <div className="look">{first ? <img key={first.url} {...pictureProps(first, { sizes: '(max-width: 900px) 100vw, 50vw', eager: true })} /> : null}</div>
      <div className="buy"><h1 className={lengthOf(p.title)}>{p.title}</h1>{p.subtitle ? <p className="sub">{p.subtitle}</p> : null}
        {p.options.map((o, k) => <fieldset key={o.name} className={`sizes${o.values.length > 4 ? ' many' : ''}`}><legend>{o.name}</legend>{o.values.map((value) => { const state = choice.state(o.name, value), x = alone ? p.variants.find((y) => y.options[k] === value) : undefined; return <label key={value} className={state}><input type="radio" name={o.name} value={value} aria-label={value} aria-describedby={x ? `size-${x.id}` : undefined} checked={choice.selection[o.name] === value} disabled={state === 'missing'} onChange={() => choice.select(o.name, value)} /><span id={x ? `size-${x.id}` : undefined}><Size p={p} v={x} value={value} />{state === 'sold_out' ? <small>Sold out</small> : null}</span></label>; })}</fieldset>)}
        {alone ? null : <p className="cost"><Price price={choice.price ?? 0} compareAt={choice.compareAt} from={choice.varies} />{!p.options.length && sizeText(v) ? <small>{sizeText(v)}</small> : null}</p>}
        <div className="buy-do"><button type="button" className="go" disabled={!buyable} onClick={() => { if (v && canBuy(v)) cart.add(v.id); }}>{words}</button>{rowOf(p) && !gone && open ? <p>or mix it: <RowButton p={p} /></p> : null}</div>
        {v && canBuy(v) && v.availability.status === 'low_stock' ? <p className="few">Only a few of this size left.</p> : null}
        <Contains p={p} className="has strong" />
        <ul className="prom">{r.order ? <li>{r.order}</li> : null}<li><DeliveryLine />. <Link href="/delivery">About delivery</Link></li>{r.returns ? <li>{r.returns} <Link href="/returns">Returns</Link></li> : null}</ul>
      </div>
    </article>
    <section className={`cutin${cut ? '' : ' flat'}`}>
      <div className="cut-t"><div className="cut-a"><h2>{bite ?? (inside.length ? 'What is inside' : 'What is in it')}</h2>{p.description ? <p className="lead">{p.description}</p> : null}</div>
        <div className="cut-b">{inside.length ? <ul className="inside">{inside.map((x) => <li key={x.id}><Link href={`/products/${x.slug}`}><span className="six"><RowPicture p={x} sizes="320px" /></span><b>{each ? `${each} × ` : ''}{x.title}</b></Link><p>{x.subtitle}</p></li>)}</ul> : null}
        {full ? <div className="made"><h3>Ingredients</h3><p><Ingredients value={full} /></p></div> : null}
        <Contains p={p} className="has strong" />{r.kitchen ? <p className="fine">{r.kitchen}</p> : null}
        {keep ? <div className="made"><h3>Keeping</h3><p>{keep}</p></div> : null}</div></div>
      {cut ? <img {...pictureProps(cut, { sizes: '(max-width: 900px) 100vw, 60vw' })} /> : more[0] ? <img {...pictureProps(more[0], { sizes: '(max-width: 900px) 100vw, 60vw' })} /> : null}
    </section>
    {related.length ? <section className="sec"><h2>{p.productType === 'macaron' ? 'Put another row beside it' : p.productType === 'box' ? 'The other boxes' : 'Also for the cupboard'}</h2><ul className={`cards of-${p.productType}`}>{related.map((x) => (x.productType === 'box' ? <BoxCard key={x.id} p={x} /> : <Card key={x.id} p={x} />))}</ul></section> : null}
  </>;
}
export function Missing({ waiting = false }: { waiting?: boolean }) {
  useHead({ title: 'Page not found', noindex: true });
  return <section className="plain"><h1>{waiting ? 'One moment' : 'Only crumbs here'}</h1><div className="read">{waiting ? <p>Looking for it.</p> : <><p>This page is gone, or it never was here.</p><p><Link className="go" href="/collections/all">See everything</Link></p></>}</div></section>;
}
