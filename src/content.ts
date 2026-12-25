import type { Picture } from '@profitstudio/online-store-engine/react';

const p = (...paragraphs: string[]) => paragraphs.map((text) => [{ text }]);
const pic = (name: string, width: number, height: number, alt: string, more: Partial<Picture> = {}): Picture => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height, ...more });
const SAMPLE = 'This is sample text for a demo shop. Replace it with your own before you sell anything.';
const FLAVOURS = ['raspberry', 'apricot', 'lemon', 'pistachio', 'earl-grey', 'blackcurrant', 'rose', 'vanilla', 'salted-caramel', 'dark-chocolate'];
const ACROSS = [7.1, 16.6, 26.1, 35.8, 45.3, 55, 64.3, 73.8, 83.3, 92.8], DOWN = [6.8, 16.7, 26.3, 35.5, 45.1, 54.5, 63.8, 73.2, 82.5, 92.1];

export default {
  sections: {
    header: { links: [{ href: '/collections/macarons', label: 'Macarons' }, { href: '/collections/gift-boxes', label: 'Gift boxes' }, { href: '/collections/biscuits', label: 'Biscuits' }, { href: '/allergens', label: 'Allergens' }, { href: '/delivery', label: 'Delivery' }] },
    opening: {
      title: 'Ten flavours in a row', line: 'Four rows fill a box.',
      wide: pic('shelf', 2400, 543, 'Ten macarons of ten flavours side by side, from raspberry red to dark chocolate'), tall: pic('tower', 1440, 2688, 'A tower of ten macarons, one of each flavour, raspberry on top'),
      stand: FLAVOURS.map((product, i) => ({ product, across: ACROSS[i]!, down: DOWN[i]! })),
    },
    fill: { title: 'Fill a box, row by row', body: 'Six macarons to a row, four rows to a box. Mix them any way you like.', room: 'Room for a row' },
    packing: {
      title: 'One row, or five?', one: 'Comes in the small box, made for one row.', two: 'Come in the middle box, made for two rows.',
      three: 'Come in the box for four, with folded card in the empty row so nothing slides.', four: 'Fill the box for four, edge to edge.', more: 'Four rows fill a box. What is over starts the next one, all in the same parcel.',
    },
    gifts: { title: 'Already chosen, for the undecided', body: 'Four gift boxes with the flavours that get on best.', first: 'one-of-each', picture: pic('one-of-each-wide', 2400, 945, 'A long plum box with ten macarons, one of each flavour'), products: ['orchard', 'teatime', 'after-dinner'] },
    tastes: { title: 'What they taste of', body: 'And what is in them, before you ask.', products: FLAVOURS },
    nextday: { title: 'With you the next working day', picture: pic('taking', 2400, 1600, 'A hand takes a lemon macaron out of a full box', { focalX: 0.7, focalY: 0.45 }), keep: 'Five days in the fridge', gift: 'Is it a gift?' },
    cupboard: { title: 'Biscuits, for the cupboard', body: 'These keep for six weeks. In theory.', products: ['butter-sables', 'jam-windows', 'florentines', 'cats-tongues'] },
    promises: {
      order: 'Order before noon, Monday to Thursday, and it is with you the next working day.', pause: 'We do not send on Fridays, so nothing waits in a depot over the weekend.',
      keep: 'Keep macarons in the fridge and eat them within 5 days of arrival. Take them out 20 minutes before eating.', keepBiscuits: 'Biscuits keep for 6 weeks in the closed box, somewhere dry.',
      gift: 'The box comes closed, with no prices inside.', returns: 'Something wrong with it? Tell us within 2 days.',
      kitchen: 'Everything is made in one kitchen that uses almonds, pistachios, hazelnuts, egg, milk, wheat, soya and sesame, so traces of all of them are possible.',
    },
    allergens: {
      title: 'What is in what', picture: pic('halves', 2400, 1280, 'Ten macarons cut in half, showing ten different fillings'),
      body: p('Every macaron contains almonds and egg. Pistachio adds a second nut. The jams have no milk in the filling, the creams do.', 'These lists are samples for a demo shop. If this is your shop, replace every one with your own recipes before you sell.'),
    },
    about: {
      title: 'Named after the frill', picture: pic('gift', 1600, 2001, 'Three closed plum boxes tied with a yellow ribbon'), action: { href: '/collections/macarons', label: 'See the ten' },
      body: p('The crinkled edge around a macaron is called its foot. We think it looks more like a frill, so we called the shop Frillou.', 'We make ten flavours and keep the list there. When a new one comes in, an old one has to go.', 'They are sold by the row because that is how a box is filled: six of one kind, side by side, standing on their edge.', SAMPLE),
    },
    delivery: { title: 'Delivery', body: p('We deliver in Ireland. You see the exact price before you order, and the parcel comes with a tracking number.', 'You can also collect your order at the kitchen for nothing. Choose it at the checkout.', SAMPLE) },
    returns: { title: 'If something is wrong', body: p('Macarons are fresh food, so we can’t take them back when you have changed your mind.', 'If a box arrives late, warm or broken, send us a photograph within 2 days of arrival and we refund it or send another. The choice is yours.', 'Biscuits in a box that is still sealed can come back within 14 days.', SAMPLE) },
    privacy: { title: 'Privacy', body: p('We keep what we need to send your order: your name, address, email and phone number. We do not sell it, and we do not use it for advertising.', 'Your bag, and the box you are filling, stay in your own browser until you order.', SAMPLE) },
    terms: { title: 'Terms', body: p('Prices include VAT. An order is accepted when we confirm it by email.', 'If we run out of a flavour after you ordered, we write to you first and never swap it without asking.', SAMPLE) },
    footer: { line: 'Six to a row. Four rows to a box.' },
  },
  aids: {},
  theme: { accent: '#43102f', fonts: 'Swash', corners: 'Round' },
};
