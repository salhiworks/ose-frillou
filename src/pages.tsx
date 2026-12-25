// The pages that are read: allergens, about, delivery, returns, privacy, terms.
import { Link, pictureProps, sectionProps, useHead, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import { DeliveryLine, RichText, lengthOf, picture, useContains, useInOrder, usePromises, type LinkValue, type Rich } from './parts.tsx';

export function Allergens() {
  const s = useSection<{ title: string; body?: Rich; picture?: Picture }>('allergens'), { info, products } = useStore(), contains = useContains(), r = usePromises(), inOrder = useInOrder(), shot = picture(s.picture);
  useHead({ title: `${s.title} | ${info.storeName}`, description: 'Every allergen in every macaron, box and biscuit, in one table.' });
  const list = inOrder(products).map((p) => ({ p, has: contains(p) })), columns = [...new Set(list.flatMap((x) => x.has ?? []))];
  return <><section className="sh" {...sectionProps('allergens')}><h1 className={lengthOf(s.title)}>{s.title}</h1><div className="read">{s.body ? <RichText value={s.body} /> : null}{r.kitchen ? <p><strong>{r.kitchen}</strong></p> : null}</div></section>
    {shot ? <div className="halves"><img {...pictureProps(shot, { sizes: '100vw', eager: true })} /></div> : null}
    {list.length ? <section className="sec"><table className="matrix" role="table"><caption className="sr">Allergens in every product</caption><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Product</th>{columns.map((c) => <th key={c} role="columnheader" scope="col">{c}</th>)}</tr></thead>
      <tbody role="rowgroup">{list.map(({ p, has }) => <tr key={p.id} role="row"><th role="rowheader" scope="row"><Link href={`/products/${p.slug}`}>{p.title}</Link></th>{has === null ? <td role="cell" colSpan={columns.length || 1} className="yes ask">Not listed yet: ask us</td> : columns.map((c) => <td key={c} role="cell" className={has.includes(c) ? 'yes' : 'no'}><span>{has.includes(c) ? c : <span className="sr">no {c}</span>}</span></td>)}</tr>)}</tbody></table></section> : null}</>;
}
export function About() {
  const s = useSection<{ title: string; body?: Rich; picture?: Picture; action?: LinkValue }>('about'), { info } = useStore(), shot = picture(s.picture);
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[0]?.map((x) => x.text).join('') ?? s.title, image: shot?.url ?? null });
  return <section className="cutin about" {...sectionProps('about')}><div className="cut-t"><h1 className={lengthOf(s.title)}>{s.title}</h1><div className="read">{s.body ? <RichText value={s.body} /> : null}{s.action?.href ? <p><Link className="go" href={s.action.href}>{s.action.label || 'See the shop'}</Link></p> : null}</div></div>{shot ? <img {...pictureProps(shot, { sizes: '(max-width: 900px) 100vw, 60vw', eager: true })} /> : null}</section>;
}
export function Plain({ id }: { id: string }) {
  const s = useSection<{ title: string; body?: Rich }>(id), { info } = useStore(), r = usePromises();
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[0]?.map((x) => x.text).join('') ?? s.title });
  const rules = id === 'delivery' ? [r.order, r.pause, r.keep, r.keepBiscuits] : id === 'returns' ? [r.returns] : [];
  return <section className="plain" {...sectionProps(id)}><h1 className={lengthOf(s.title)}>{s.title}</h1><div className="read">{id === 'delivery' ? <p className="big"><DeliveryLine /></p> : null}{rules.some(Boolean) ? <ul className="rules">{rules.filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul> : null}{s.body ? <RichText value={s.body} /> : null}{info.contactEmail ? <p>Questions? <a href={`mailto:${info.contactEmail}`}>{info.contactEmail}</a></p> : null}</div></section>;
}
