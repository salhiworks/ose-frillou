import './store.css';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { matchPath, useCart, usePath, useStore, useTheme } from '@profitstudio/online-store-engine/react';
import { FillingProvider } from './filling.tsx';
import { Home } from './home.tsx';
import { CartPage, CheckoutPage, OrderPage } from './order.tsx';
import { About, Allergens, Plain } from './pages.tsx';
import { Bag, Bar, Footer, Header } from './parts.tsx';
import { Collection, Missing, ProductPage } from './shop.tsx';

export default function App() {
  const path = usePath(), cart = useCart(), theme = useTheme(), { info } = useStore(), [bag, setBag] = useState(false), added = useRef(cart.added);
  useEffect(() => { if (cart.added !== added.current) { added.current = cart.added; setBag(true); } }, [cart.added]);
  useEffect(() => { setBag(false); }, [path]);
  const product = matchPath('/products/:slug', path), collection = matchPath('/collections/:slug', path), closed = info.acceptingOrders !== 'open';
  const paying = ['/cart', '/checkout', '/order'].includes(path);
  return <div className={['store', theme.fonts === 'Plain' && 'plainly', theme.corners === 'Soft' && 'soft', theme.corners === 'Straight' && 'straight', (path === '/' || product) && 'rosy'].filter(Boolean).join(' ')} style={{ '--plum': theme.accent } as CSSProperties}>
    <FillingProvider>
      <Header onBag={() => setBag(true)} />
      {closed ? <p className="notice" role="status">{info.pauseMessage || 'We are not taking orders right now. Your bag keeps what you put in it.'}</p> : null}
      <main id="main" tabIndex={-1}>
        {path === '/' ? <Home /> : product ? <ProductPage slug={product.slug!} /> : collection ? <Collection key={collection.slug} slug={collection.slug!} /> : path === '/about' ? <About /> : path === '/allergens' ? <Allergens />
          : ['/delivery', '/returns', '/privacy', '/terms'].includes(path) ? <Plain key={path} id={path.slice(1)} /> : path === '/cart' ? <CartPage /> : path === '/checkout' ? <CheckoutPage /> : path === '/order' ? <OrderPage /> : <Missing />}
      </main>
      {paying ? null : <Bar home={path === '/'} />}
      <Footer /><Bag open={bag} onClose={() => setBag(false)} />
    </FillingProvider>
  </div>;
}
