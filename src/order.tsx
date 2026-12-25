// Bag, checkout and order pages.
import { useId, type ReactNode, useEffect, useRef, type ReactElement } from 'react';
import { BotCheck, Link, pictureProps, useCart, useCheckout, useHead, useOrder, useStore, type CheckoutField } from '@profitstudio/online-store-engine/react';
import { BagLines, BagSum, BoxCard, Card, Contains, StillInBox, Together, Travel, shotOf, sizeText, soldOut, usePromises } from './parts.tsx';

/** An empty bag is a place to start from: the box to fill, and boxes that are packed already. */
function Empty({ title }: { title: string }) {
  const all = useStore().products.filter((p) => !soldOut(p)), boxes = all.filter((p) => p.productType === 'box').slice(0, 3), some = boxes.length ? boxes : all.slice(0, 4);
  return <><section className="till none"><h1>{title}</h1><StillInBox /><p><Link className="go" href="/#box">Fill a box</Link></p></section>
    {some.length ? <section className="sec"><h2>Or take one that is packed</h2><ul className={`cards of-${boxes.length ? 'box' : 'macaron'}`}>{some.map((p, i) => (p.productType === 'box' ? <BoxCard key={p.id} p={p} eager={i < 2} /> : <Card key={p.id} p={p} eager={i < 2} />))}</ul></section> : null}</>;
}

export function CartPage() {
  const cart = useCart(), { info } = useStore();
  useHead({ title: 'Your bag', noindex: true });
  // What is in it is known only in the browser. Until then: no "0.00" and nothing that moves away again.
  if (!cart.ready) return <section className="till wait"><h1>Your bag</h1></section>;
  if (!cart.count) return <Empty title="Empty bag" />;
  const blocked = cart.lines.some((l) => l.problem) || info.acceptingOrders !== 'open';
  return <section className="till"><h1>Your bag</h1><div className="till-in"><div><BagLines /><StillInBox /></div><aside className="slip" aria-label="Total"><BagSum>{blocked ? <button type="button" className="go" disabled>Go to checkout</button> : <Link className="go" href="/checkout">Go to checkout</Link>}</BagSum></aside></div></section>;
}

const days = (a: number | null, b: number | null) => (a == null && b == null ? '' : a === b || b == null || a == null ? `${b ?? a} working day${(b ?? a) === 1 ? '' : 's'}` : `${a} to ${b} working days`);
const SAY: Record<string, string> = { bank_transfer: 'You get our bank details with your order. We send it when the transfer is in.', cash_on_delivery: 'Pay the courier at the door.', pay_at_pickup: 'Card or cash when you collect it.', card: 'You pay on the secure page of our payment provider.' };

export function CheckoutPage() {
  const c = useCheckout(), cart = useCart(), { money, info, mode } = useStore(), { gift, order, kitchen } = usePromises(), q = c.quote;
  useHead({ title: 'Checkout', noindex: true });
  // The bag is emptied a moment before the order page opens. Until then the finished form stays: nobody who has just ordered reads that the bag is empty.
  const sent = useRef(false), last = useRef<ReactElement | null>(null);
  useEffect(() => { if (c.placing) sent.current = true; else if (cart.count) sent.current = false; }, [c.placing, cart.count]);
  if (cart.ready && !cart.count) return (c.placing || sent.current) && last.current ? last.current : <Empty title="Empty bag" />;
  const field = (k: CheckoutField, label: string, rest: Omit<Parameters<typeof Field>[0], 'label' | 'value' | 'error' | 'onChange'> = {}) => <Field label={label} value={String(c.values[k] ?? '')} error={c.errors[k]} onChange={(v) => c.set({ [k]: v })} {...rest} />;
  const ship = c.values.fulfilment === 'shipping';
  return last.current = <form className="till" noValidate onSubmit={(e) => { e.preventDefault(); void c.place(); }}><h1>Checkout</h1>
    {mode === 'demo' ? <p className="demo">This is a demo. You can place an order, but nothing is paid and nothing is sent.</p> : null}
    <div className="till-in">
      <div className="ask">
        <fieldset><legend>You</legend>{field('email', 'Email', { type: 'email', autoComplete: 'email' })}<div className="two">{field('name', 'Name', { autoComplete: 'name' })}{field('phone', c.phoneRequired ? 'Phone' : 'Phone (optional)', { type: 'tel', autoComplete: 'tel', hint: ship ? 'Only for the courier.' : undefined })}</div></fieldset>
        <fieldset><legend>Delivery</legend>
          {c.fulfilments.length > 1 ? <div className="options">{c.fulfilments.map((f) => <Option key={f} name="fulfilment" checked={c.values.fulfilment === f} onPick={() => c.set({ fulfilment: f })} title={f === 'shipping' ? 'Send it to me' : 'I will collect it'} note={f === 'pickup' ? [info.pickup?.name, info.pickup?.address].filter(Boolean).join(', ') : ''} />)}</div> : null}
          {ship ? <><Select label="Country" value={c.values.country} error={c.errors.country} onChange={(country) => c.set({ country })} options={c.countries.map((x) => [x.code, x.name])} />{field('line1', 'Street and number', { autoComplete: 'address-line1' })}<Field label="Flat, floor or company (optional)" value={c.values.line2} onChange={(line2) => c.set({ line2 })} autoComplete="address-line2" /><div className="two">{field('postcode', 'Postcode', { autoComplete: 'postal-code' })}{field('city', 'City', { autoComplete: 'address-level2' })}</div>{c.errors.region ? field('region', 'State or region', { autoComplete: 'address-level1' }) : null}
            {q?.shippingOptions.length ? <div className="options" role="radiogroup" aria-label="Delivery speed">{q.shippingOptions.map((o) => <Option key={o.id} name="rate" checked={q.shippingRate?.id === o.id} onPick={() => c.set({ shippingRateId: o.id })} title={o.name} note={days(o.estimateMinDays, o.estimateMaxDays)} side={o.amount === 0 ? 'Free' : money(o.amount)} />)}</div> : null}</> : info.pickup?.instructions ? <p>{info.pickup.instructions}</p> : null}</fieldset>
        <fieldset><legend>Payment</legend><div className="options">{c.paymentMethods.map((m) => <Option key={m.code} name="pay" checked={c.values.paymentMethod === m.code} onPick={() => c.set({ paymentMethod: m.code })} title={m.label} note={SAY[m.code] ?? ''} />)}</div>{c.errors.paymentMethod ? <p className="wrong">{c.errors.paymentMethod}</p> : null}
          <Field label="Message for the card, or a note for us (optional)" hint={gift} value={c.values.note} onChange={(note) => c.set({ note })} /></fieldset>
      </div>
      <aside className="slip" aria-label="Your order"><ul className="short">{cart.lines.map((l) => { const shot = shotOf(l.product, l.variant); return <li key={l.variantId}>{shot ? <span className="shot"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '72px' })} /></span> : null}<span><b>{l.quantity} × {l.product.title}</b>{sizeText(l.variant)}</span><span className="price">{money(l.amount)}</span></li>; })}</ul>
        <Travel lines={cart.lines} /><Together of={cart.lines.map((l) => l.product)} what="This order" />{kitchen ? <details><summary>Traces</summary><p>{kitchen}</p></details> : null}
        <Row k="Subtotal" v={money(q?.subtotal ?? cart.subtotal)} />{q && q.discount > 0 ? <Row k="Discount" v={`−${money(q.discount)}`} /> : null}<Row k={ship ? 'Delivery' : 'Collection'} v={q?.shipping == null ? 'Add your address' : q.shipping === 0 ? 'Free' : money(q.shipping)} />{q?.tax ? <Row k={q.pricesIncludeTax ? `${q.taxLabel} (included)` : q.taxLabel} v={money(q.tax)} /> : null}
        <p className="tot" aria-live="polite"><span>{c.exact ? 'Total' : 'Total, about'}</span><span className="price">{q?.total != null ? money(q.total) : '–'}</span></p>
        <BotCheck onToken={c.setBotToken} />{c.message ? <p className="wrong" role="alert">{c.message}</p> : null}
        <button className="go" disabled={c.placing || info.acceptingOrders !== 'open' || c.needsBotToken}>{c.placing ? 'One moment' : info.acceptingOrders !== 'open' ? 'Orders are paused' : 'Place order'}</button>
        {ship && order ? <p className="fine">{order}</p> : null}<p className="fine">By ordering you accept our <Link href="/terms">terms</Link>. Read about <Link href="/returns">returns</Link> and <Link href="/privacy">privacy</Link>.</p></aside>
    </div></form>;
}
const Row = ({ k, v }: { k: string; v: ReactNode }) => <p className="row"><span>{k}</span><span className="price">{v}</span></p>;
function Field({ label, value, error, hint, onChange, type = 'text', autoComplete }: { label: string; value: string; error?: string | undefined; hint?: string | undefined; onChange: (v: string) => void; type?: string; autoComplete?: string }) {
  const id = useId();
  return <p className="field"><label htmlFor={id}>{label}</label><input id={id} type={type} autoComplete={autoComplete} value={value} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}n` : undefined} onChange={(e) => onChange(e.target.value)} />{error || hint ? <span id={`${id}n`} className={error ? 'wrong' : 'fine'}>{error ?? hint}</span> : null}</p>;
}
function Select({ label, value, error, onChange, options }: { label: string; value: string; error?: string | undefined; onChange: (v: string) => void; options: [string, string][] }) {
  const id = useId();
  return <p className="field"><label htmlFor={id}>{label}</label><select id={id} value={value} autoComplete="country" aria-invalid={error ? true : undefined} onChange={(e) => onChange(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>{error ? <span className="wrong">{error}</span> : null}</p>;
}
const Option = ({ name, checked, onPick, title, note, side }: { name: string; checked: boolean; onPick: () => void; title: string; note?: string; side?: string }) => <label className="option"><input type="radio" name={name} checked={checked} onChange={onPick} /><span><b>{title}</b>{note ? <span>{note}</span> : null}</span>{side ? <span className="price">{side}</span> : null}</label>;

export function OrderPage() {
  const { state, order: o, reload } = useOrder(), { money, info, products, mode } = useStore();
  useHead({ title: 'Your order', noindex: true });
  // The same shape as the order that follows, so nothing moves when it arrives.
  if (state === 'loading') return <section className="done"><div className="done-top"><h1>One moment</h1><p>Finding your order.</p></div></section>;
  if (state !== 'ready' || !o) return <section className="plain"><h1>{state === 'failed' ? 'That did not load' : 'No order here'}</h1><div className="read">{state === 'failed' ? <p>Your order is safe. <button type="button" className="quiet" onClick={reload}>Try again</button></p> : state === 'missing' ? <p>Open the link in your confirmation email, or write to {info.contactEmail ? <a href={`mailto:${info.contactEmail}`}>{info.contactEmail}</a> : 'us'}.</p> : null}</div></section>;
  const cancelled = o.status === 'cancelled' || o.status === 'expired', sent = ['shipped', 'delivered', 'picked_up'].includes(o.fulfilmentStatus), ready = o.fulfilmentStatus === 'ready_for_pickup', paid = o.paymentStatus === 'paid', pickup = o.fulfilment === 'pickup';
  const next = o.status === 'expired' ? 'The transfer did not arrive in time, so we closed this order.' : cancelled ? 'This order was cancelled.' : o.fulfilmentStatus === 'returned' ? 'It came back to us.' : sent ? (pickup ? 'You have collected it. Enjoy them.' : o.fulfilmentStatus === 'delivered' ? 'It has arrived. Enjoy them.' : 'It is on its way.') : ready ? 'It is ready. Come and collect it.' : o.payment.method === 'bank_transfer' && !paid ? 'One thing left: send the transfer. We keep your boxes aside until it arrives.' : pickup ? 'We are packing it. We write when you can collect it.' : 'We are packing it. We write when it leaves.';
  return <section className="done"><div className="done-top"><h1>{cancelled ? 'Order closed' : 'Thank you'}</h1><p>{next}</p><p className="no">Order {o.number}{mode === 'demo' ? ', a demo order' : ''}</p></div>
    <div className="till-in"><div className="cards">
      {o.payment.method === 'bank_transfer' && !paid && !cancelled ? <div><h2>Bank transfer</h2><p><b className="price">{money(o.total)}</b> with the reference <b>{o.number}</b></p>{o.payment.instructions ? <p className="pre">{o.payment.instructions}</p> : null}</div> : null}
      {o.payment.method === 'cash_on_delivery' && !paid && !cancelled ? <div><h2>Pay at the door</h2><p>Have {money(o.total)} ready for the courier.</p></div> : null}
      {o.pickup && !cancelled ? <div><h2>Collect it</h2><p>{[o.pickup.name, o.pickup.address].filter(Boolean).join(', ')}</p>{o.pickup.instructions ? <p>{o.pickup.instructions}</p> : null}</div> : null}
      {o.tracking?.number || o.tracking?.url ? <div><h2>Follow it</h2><p>{o.tracking.carrier} {o.tracking.url ? <a href={o.tracking.url} rel="noreferrer">{o.tracking.number ?? 'Track the parcel'}</a> : o.tracking.number}</p></div> : null}
      <div><h2>Keep this page</h2><p>Its address is the private link to your order.{o.store.email ? <> Questions? <a href={`mailto:${o.store.email}`}>{o.store.email}</a></> : null}</p></div>
    </div>
    <aside className="slip" aria-label="What you ordered"><ul className="short">{o.lines.map((l, i) => { const p = products.find((x) => x.title === l.productTitle), shot = p && shotOf(p, p.variants.find((v) => v.options.join() === l.options.map((x) => x.value).join())); return <li key={i}>{shot ? <span className="shot"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '72px' })} /></span> : null}<span><b>{l.quantity} × {l.productTitle}</b>{l.options.map((x) => x.value).join(', ')}{p ? <Contains p={p} /> : null}</span><span className="price">{money(l.amount)}</span></li>; })}</ul><Row k="Subtotal" v={money(o.subtotal)} />{o.discount ? <Row k="Discount" v={`−${money(o.discount)}`} /> : null}<Row k={o.shippingMethod?.name ?? (pickup ? 'Collection' : 'Delivery')} v={o.shipping ? money(o.shipping) : 'Free'} />{o.tax ? <Row k={o.pricesIncludeTax ? `${o.taxLabel} (included)` : o.taxLabel} v={money(o.tax)} /> : null}<p className="tot"><span>Total</span><span className="price">{money(o.total)}</span></p><p className="fine">{o.payment.label}{paid ? ', paid' : ''}</p></aside>
  </div></section>;
}
