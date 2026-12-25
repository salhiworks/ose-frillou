import type { SeedMedia, SeedProduct, StoreSeed } from '@profitstudio/online-store-engine/demo';
import { RECIPES } from './recipes.ts';

type Pic = { url: string; alt: string; width: number; height: number };
const pic = (name: string, width: number, height: number, alt: string): Pic => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height });
const tall = (name: string, alt: string) => pic(name, 1600, 2001, alt);

type Flavour = Exclude<keyof typeof RECIPES, 'butter-sables' | 'jam-windows' | 'florentines' | 'cats-tongues'>;
type Biscuit = Exclude<keyof typeof RECIPES, Flavour>;

/** One flavour of macaron, sold by the row: one, two or four rows of six. */
const macaron = (slug: Flavour, title: string, colour: string, line: string, description: string, bite: string, look: string, cut: string, stock: [number, number, number]): SeedProduct => ({
  slug, title, subtitle: line, description, productType: 'macaron',
  attributes: {
    colour, bite, ingredients: RECIPES[slug],
    row: pic(`row-${slug}`, 1176, 248, ''), cut: tall(`cut-${slug}`, cut),
  },
  options: [{ name: 'How many', values: ['6 macarons', '12 macarons', '24 macarons'] }],
  variants: [6, 12, 24].map((pieces, i) => ({ options: [`${pieces} macarons`], price: (pieces / 6) * 1400, stock: stock[i]!, sku: `FR-${slug.toUpperCase()}-${pieces}`, weightGrams: pieces * 18 + 90, attributes: { pieces } })),
  media: [tall(slug, look)],
});
const box = (slug: string, title: string, line: string, description: string, inside: Flavour[], sizes: { pieces: number; price: number; stock: number }[], media: SeedMedia[]): SeedProduct => ({
  slug, title, subtitle: line, description, productType: 'box', attributes: { inside },
  options: sizes.length > 1 ? [{ name: 'How many', values: sizes.map((s) => `${s.pieces} macarons`) }] : [],
  variants: sizes.map((s) => ({ options: sizes.length > 1 ? [`${s.pieces} macarons`] : [], price: s.price, stock: s.stock, sku: `FR-${slug.toUpperCase()}-${s.pieces}`, weightGrams: s.pieces * 18 + 120, attributes: { pieces: s.pieces } })),
  media,
});
/** A gift box in two sizes: its picture changes with the size and shows exactly that many. */
const gift = (slug: string, title: string, line: string, description: string, inside: Flavour[], stock: [number, number]) => box(slug, title, line, description, inside,
  [{ pieces: 12, price: 2800, stock: stock[0] }, { pieces: 24, price: 5600, stock: stock[1] }],
  [12, 24].map((n) => ({ ...pic(`box-${slug}-${n}`, 1600, n === 12 ? 1461 : 1455, `An open plum box from above with ${n} macarons in ${n === 12 ? 'two' : 'four'} rows: ${line.toLowerCase().replace(/\.$/, '')}`), option: { name: 'How many', value: `${n} macarons` } })));
/** A biscuit, sold by weight. `cut` shows its inside in the lower half of its page; a shop with one picture leaves it out. */
const biscuit = (slug: Biscuit, title: string, line: string, description: string, bite: string, look: string, cut: string, sizes: [number, number, number][]): SeedProduct => ({
  slug, title, subtitle: line, description, productType: 'biscuit', attributes: { bite, ingredients: RECIPES[slug], cut: tall(`cut-${slug}`, cut) },
  options: [{ name: 'Box', values: sizes.map(([g]) => `${g} g`) }],
  variants: sizes.map(([grams, price, stock]) => ({ options: [`${grams} g`], price, stock, sku: `FR-${slug.toUpperCase()}-${grams}`, weightGrams: grams + 80, attributes: { grams } })),
  media: [tall(slug, look)],
});

const FLAVOURS: Flavour[] = ['raspberry', 'apricot', 'lemon', 'pistachio', 'earl-grey', 'blackcurrant', 'rose', 'vanilla', 'salted-caramel', 'dark-chocolate'];
const BOXES = ['one-of-each', 'orchard', 'teatime', 'after-dinner'], BISCUITS: Biscuit[] = ['butter-sables', 'jam-windows', 'florentines', 'cats-tongues'];

export default {
  settings: {
    storeName: 'Frillou', contactEmail: 'hello@frillou.example', currency: 'EUR', locale: 'en-IE', timeZone: 'Europe/Dublin', originCountry: 'IE',
    pickupEnabled: true, pickupName: 'The kitchen', pickupAddress: '12 Sample Street, Dublin 8', pickupInstructions: 'Tuesday to Saturday, 10 to 16.', acceptingOrders: 'open', lowStockThreshold: 5,
    taxEnabled: true, pricesIncludeTax: true, taxLabel: 'VAT',
  },
  zones: [{ name: 'Ireland', areas: [{ country: 'IE' }], rates: [{ name: 'To your door', kind: 'flat', amount: 590, freeOver: 5000, estimateMinDays: 1, estimateMaxDays: 1 }] }],
  taxRates: [{ country: 'IE', ratePpm: 135000, label: 'VAT', appliesToShipping: true }],
  paymentMethods: [{ code: 'bank_transfer', enabled: true, instructions: 'Use your order number as the reference. This is a demo: do not send money.' }, { code: 'pay_at_pickup', enabled: true }],
  products: [
    box('one-of-each', 'One of each', 'All ten flavours in one long box.', 'Can’t decide? Have the lot. Ten macarons, one of every flavour we make.', FLAVOURS, [{ pieces: 10, price: 2400, stock: 34 }],
      [pic('one-of-each', 1600, 1456, 'A long plum box with ten macarons, one of each flavour'), pic('gift', 1600, 2001, 'Three closed plum boxes tied with a yellow ribbon')]),
    gift('orchard', 'Orchard', 'Raspberry, apricot, lemon, pistachio.', 'Three fruits and the nut that likes them. The bright one.', ['raspberry', 'apricot', 'lemon', 'pistachio'], [26, 18]),
    gift('teatime', 'Teatime', 'Earl Grey, blackcurrant, rose, vanilla.', 'Made for a pot of tea and somebody to talk to.', ['earl-grey', 'blackcurrant', 'rose', 'vanilla'], [17, 9]),
    gift('after-dinner', 'After dinner', 'Dark chocolate, salted caramel, vanilla, raspberry.', 'For when the plates are gone and nobody wants to leave.', ['dark-chocolate', 'salted-caramel', 'vanilla', 'raspberry'], [21, 12]),
    macaron('raspberry', 'Raspberry', '#c9304f', 'Sharp, red, all fruit.', 'Raspberry jam, cooked short so that it stays sharp. No cream.', 'Crisp, then soft, then jam', 'One raspberry macaron with dark red jam', 'A raspberry macaron cut in half, with jam in the middle', [48, 30, 14]),
    macaron('apricot', 'Apricot', '#e8823a', 'Sunny, with a little bite.', 'Apricot jam with a squeeze of lemon. No cream.', 'Jam right to the edge', 'Two apricot macarons, one on top of the other', 'Both halves of an apricot macaron with glossy jam', [36, 22, 9]),
    macaron('lemon', 'Lemon', '#f0c53a', 'Lemon curd, properly sour.', 'Lemon curd whipped with butter. The sour one.', 'It runs a little', 'A lemon macaron standing on its edge', 'Half a lemon macaron with curd running out', [52, 28, 12]),
    macaron('pistachio', 'Pistachio', '#9db554', 'Roasted nuts and a pinch of salt.', 'Ground roasted pistachios in a soft white chocolate cream.', 'More nut than sugar', 'Two pistachio macarons, one leaning on the other', 'A cut pistachio macaron beside three pistachio kernels', [40, 24, 3]),
    macaron('earl-grey', 'Earl Grey', '#8ea6be', 'A cup of tea with cream.', 'Cream steeped with black tea and bergamot, then set with white chocolate.', 'The specks are tea', 'A grey-blue Earl Grey macaron with specks of tea', 'Two halves of an Earl Grey macaron, stacked, with ivory cream', [26, 14, 6]),
    macaron('blackcurrant', 'Blackcurrant', '#6d3f86', 'Dark, tart and jammy.', 'Blackcurrant jam and nothing else. No cream.', 'Nearly black inside', 'Three blackcurrant macarons, one leaning on the others', 'A blackcurrant macaron cut in half, its jam nearly black', [30, 18, 8]),
    macaron('rose', 'Rose', '#e88b9c', 'Soft, floral, not soapy.', 'Light buttercream with rose water, used carefully.', 'Go on, one bite', 'Two rose macarons standing side by side', 'A rose macaron with a bite taken out of it', [22, 11, 0]),
    macaron('vanilla', 'Vanilla', '#efe0c0', 'Plain on purpose.', 'Buttercream with seeds from the pod. The one children pick.', 'Real seeds, no yellow', 'A vanilla macaron, open, with its cream showing', 'Both halves of a vanilla macaron, filled with cream', [58, 33, 16]),
    macaron('salted-caramel', 'Salted caramel', '#bd7a3c', 'Dark sugar, butter, sea salt.', 'Caramel taken nearly to bitter, then calmed down with butter and cream.', 'Pull it apart slowly', 'Three salted caramel macarons in a crooked stack', 'A salted caramel macaron pulled apart, caramel hanging between the halves', [44, 26, 11]),
    macaron('dark-chocolate', 'Dark chocolate', '#4d2c22', 'Bitter first, then sweet.', 'Ganache of 70 % dark chocolate and cream, with cocoa on the shell.', 'Thick as a truffle', 'Two dark chocolate macarons dusted with cocoa', 'A cut dark chocolate macaron, thick with ganache', [50, 31, 15]),
    biscuit('butter-sables', 'Butter sablés', 'Sandy, salty, all butter.', 'Thick round shortbread, rolled in sugar at the edge.', 'It breaks like sand', 'A pile of round butter biscuits with sugared edges', 'A butter biscuit broken in two, pale and crumbly inside', [[150, 950, 60], [300, 1700, 28]]),
    biscuit('jam-windows', 'Jam windows', 'Almond biscuit, raspberry in the middle.', 'Two almond biscuits with raspberry jam looking out.', 'Jam all the way through', 'Round biscuits with a window of red jam', 'A jam window cut in half, with raspberry jam between two almond biscuits', [[160, 1150, 42], [320, 2100, 15]]),
    biscuit('florentines', 'Florentines', 'Nuts and orange on dark chocolate.', 'Thin and chewy, with candied orange and a dark chocolate back.', 'Nuts on top, chocolate below', 'A stack of florentines, one showing its chocolate back', 'A broken florentine in front of a whole one: nuts and candied orange on dark chocolate', [[140, 1250, 33], [280, 2300, 4]]),
    biscuit('cats-tongues', 'Cat’s tongues', 'Thin, crisp, half dipped in chocolate.', 'The lightest biscuit we make, with one end in dark chocolate.', 'One snap, two halves', 'Long thin biscuits with one end dipped in chocolate', 'A cat’s tongue snapped in the middle in front of two whole ones', [[120, 950, 50], [240, 1700, 0]]),
  ],
  collections: [
    { slug: 'all', position: 1, title: 'Everything', description: 'Ten macarons, four gift boxes, four biscuits.', products: [...BOXES, ...FLAVOURS, ...BISCUITS] },
    { slug: 'macarons', position: 2, title: 'Macarons', description: 'Sold by the row: six of one flavour.', products: FLAVOURS },
    { slug: 'gift-boxes', position: 3, title: 'Gift boxes', description: 'Flavours that get on, already packed.', products: BOXES },
    { slug: 'biscuits', position: 4, title: 'Biscuits', description: 'For the cupboard. They keep for weeks, in theory.', products: [...BISCUITS] },
  ],
  demoOrders: { count: 46, country: 'IE', cities: ['Dublin', 'Cork', 'Galway', 'Limerick'], postcodes: ['D08 X000', 'T12 X000', 'H91 X000', 'V94 X000'] },
} satisfies StoreSeed;
