import { color, defineStorefront, group, image, link, list, number, productRef, richText, text } from '@profitstudio/online-store-engine/storefront';

const plainPage = (label: string) => ({ kind: 'section' as const, label, fields: {
  title: text({ label: 'Title', max: 60, required: true }),
  body: richText({ label: 'Text', max: 6000, marks: ['bold', 'italic', 'link'] }),
} });
const goTo = (label: string, labelMax = 28) => link({ label, allow: ['internal'], labelMax });
const title = (max = 50) => text({ label: 'Title', max, required: true });
const body = (max = 160) => text({ label: 'Text', max, multiline: true });
const products = (label: string, max: number) => list(productRef({ label: 'Product', required: true }), { label, min: 0, max });
const ingredients = text({ label: 'Everything in it', max: 2000, multiline: true, help: 'Write every allergen in CAPITALS, like this: ground ALMONDS, EGG white, butter (MILK). The shop reads its "Contains" lines from the words in capitals, on every page and in the bag. Name each nut: ALMONDS, PISTACHIOS.' });

export default defineStorefront({
  id: 'frillou', name: 'Frillou', engine: '^1.0.0-alpha.0', contract: '1.0.0', contentVersion: 1,
  sections: {
    header: { kind: 'section', label: 'Menu', fields: { links: list(link({ label: 'Link', allow: ['internal'], labelMax: 18 }), { label: 'Links', min: 1, max: 5 }) } },
    opening: { kind: 'section', label: 'First screen', fields: {
      title: title(40), line: text({ label: 'After the price of a row', max: 60, help: 'The price of a row stands in front of it.' }),
      wide: image({ label: 'Picture for computers', aspect: '22:5', minWidth: 1600, alt: 'required', help: 'All flavours side by side in one line, on the pink of the shop. Leave it empty to show the ordinary product pictures.' }),
      tall: image({ label: 'Picture for phones', aspect: '15:28', minWidth: 900, alt: 'required', help: 'The same flavours in a tower, the tower at the left.' }),
      stand: list(group({
        product: productRef({ label: 'Flavour', required: true }),
        across: number({ label: 'Where it stands in the wide picture', min: 0, max: 100, unit: '%', help: 'The middle of the macaron, from the left edge.' }),
        down: number({ label: 'Where it lies in the tower', min: 0, max: 100, unit: '%', help: 'The middle of the macaron, from the top edge.' }),
      }), { label: 'Flavours, from left to right and top to bottom', min: 0, max: 12 }),
    } },
    fill: { kind: 'section', label: 'The box that fills', fields: { title: title(), body: body(), room: text({ label: 'In an empty row', max: 40 }) } },
    packing: { kind: 'section', label: 'How rows travel', fields: {
      title: title(), one: text({ label: 'One row', max: 120 }), two: text({ label: 'Two rows', max: 120 }), three: text({ label: 'Three rows', max: 120 }), four: text({ label: 'Four rows', max: 120 }), more: text({ label: 'Five rows and more', max: 120, help: 'Prices and delivery cost come from your products and your delivery settings.' }),
    } },
    gifts: { kind: 'section', label: 'Gift boxes on the first page', fields: { title: title(), body: body(), first: productRef({ label: 'The large one' }), picture: image({ label: 'Its wide picture', aspect: '5:2', minWidth: 1600, alt: 'required' }), products: products('The others', 6) } },
    tastes: { kind: 'section', label: 'Flavours on the first page', fields: { title: title(), body: body(), products: products('Flavours', 16) } },
    nextday: { kind: 'section', label: 'Delivery on the first page', fields: { title: title(40), picture: image({ label: 'Wide picture, empty at the left', aspect: '3:2', minWidth: 1600, alt: 'required' }), keep: text({ label: 'Title above how long they keep', max: 40 }), gift: text({ label: 'Title above gifts', max: 40 }) } },
    cupboard: { kind: 'section', label: 'Biscuits on the first page', fields: { title: title(), body: body(), products: products('Products', 8) } },
    promises: { kind: 'section', label: 'Your rules, used on every page', fields: {
      order: text({ label: 'When an order arrives', max: 140, help: 'Shown on the first page, beside every button, in the bag and on the delivery page. Change it here and it changes everywhere.' }),
      pause: text({ label: 'Days you do not send', max: 140 }), keep: text({ label: 'How long macarons keep', max: 140 }), keepBiscuits: text({ label: 'How long biscuits keep', max: 140 }),
      gift: text({ label: 'Gifts', max: 140 }), returns: text({ label: 'Returns, in one line', max: 90 }),
      kitchen: text({ label: 'Traces', max: 220, multiline: true, help: 'Every allergen that is used in your kitchen.' }),
    } },
    allergens: { kind: 'section', label: 'Allergens page', fields: { title: title(60), body: richText({ label: 'Text', max: 2000, marks: ['bold', 'italic', 'link'] }), picture: image({ label: 'Picture', aspect: '15:8', minWidth: 1600, alt: 'required' }) } },
    about: { kind: 'section', label: 'About page', fields: { title: title(60), body: richText({ label: 'Text', max: 3000, marks: ['bold', 'italic', 'link'] }), picture: image({ label: 'Picture', aspect: '4:5', minWidth: 1200, alt: 'required' }), action: goTo('Button') } },
    delivery: plainPage('Delivery page'), returns: plainPage('Returns page'), privacy: plainPage('Privacy page'), terms: plainPage('Terms page'),
    footer: { kind: 'section', label: 'Footer', fields: { line: text({ label: 'A line above the links', max: 80 }) } },
  },
  pages: {
    home: { path: '/', sections: ['header', 'opening', 'fill', 'packing', 'gifts', 'tastes', 'nextday', 'cupboard', 'promises', 'footer'] },
    allergens: { path: '/allergens', sections: ['allergens', 'promises'] }, about: { path: '/about', sections: ['about'] },
    delivery: { path: '/delivery', sections: ['delivery', 'promises', 'packing'] }, returns: { path: '/returns', sections: ['returns', 'promises'] },
    privacy: { path: '/privacy', sections: ['privacy'] }, terms: { path: '/terms', sections: ['terms'] },
  },
  routes: { product: '/products/:slug', collection: '/collections/:slug' },
  productTypes: {
    macaron: {
      label: 'Macaron',
      attributes: {
        ingredients, colour: color({ label: 'Its colour', help: 'Drawn in the box when there is no picture of a row.' }),
        row: image({ label: 'Six in a row, from above', aspect: '19:4', minWidth: 900, alt: 'optional', help: 'Six macarons on their edge, side by side, seen from straight above. It fills a row of the box.' }),
        cut: image({ label: 'Cut in half', aspect: '4:5', minWidth: 1200, alt: 'required' }), bite: text({ label: 'Words beside the cut one', max: 50 }),
      },
      variantAttributes: { pieces: number({ label: 'Macarons in it', min: 1, max: 500, integer: true, help: 'Six are one row. The size with six can be put in the box on the first page.' }) },
      options: { 'How many': {} },
      gallery: { by: null, aspect: '4:5', minWidth: 1200 },
    },
    box: {
      label: 'Gift box',
      attributes: { inside: list(productRef({ label: 'Flavour', required: true }), { label: 'Flavours inside, the same number of each', min: 0, max: 16, help: 'The box takes its allergens from these flavours.' }) },
      variantAttributes: { pieces: number({ label: 'Macarons in it', min: 1, max: 500, integer: true, help: 'The picture of this size must show exactly this many.' }) },
      options: { 'How many': {} },
      gallery: { by: 'How many', aspect: '11:10', minWidth: 1200 },
    },
    biscuit: {
      label: 'Biscuit', attributes: {
        ingredients,
        cut: image({ label: 'Broken or cut, to show the inside', aspect: '4:5', minWidth: 1200, alt: 'required', help: 'Without it the words stand alone.' }), bite: text({ label: 'Words beside the broken one', max: 50 }),
      },
      variantAttributes: { grams: number({ label: 'Weight inside', min: 1, max: 20000, unit: 'g', help: 'The price per 100 g is worked out from it.' }) },
      options: { Box: {} },
      gallery: { by: null, aspect: '4:5', minWidth: 1200 },
    },
  },
  theme: {
    accent: { kind: 'palette', colors: ['#43102f', '#7a1231', '#1d3a2d', '#22305e', '#4a2415'], on: ['#ffffff', '#f9c1cb'], text: ['#ffffff', '#f9c1cb'], min: 4.5 },
    fonts: { kind: 'choice', options: ['Swash', 'Plain'] },
    corners: { kind: 'choice', options: ['Round', 'Soft', 'Straight'] },
  },
});
