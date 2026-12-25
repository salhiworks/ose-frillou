// What is in everything, once. An allergen is written in CAPITALS inside the
// ingredients, as food law asks for on a pack, and the shop reads its
// "Contains" lines from exactly those capitals (src/allergens.ts). There is no
// second list to forget. A gift box holds no list of its own: it names its
// flavours, and the shop adds theirs together.
// scripts/check-allergens.mjs fails when a known allergen is not in capitals.
// These are samples for a demo shop, not recipes to sell by.
const shell = 'Shell: ground ALMONDS, icing sugar, EGG white, sugar, plant-based food colour.';
const white = 'white chocolate (sugar, cocoa butter, whole MILK powder, SOYA lecithin)';
const dark = 'dark chocolate (cocoa mass, sugar, cocoa butter, SOYA lecithin)';
const macaron = (filling: string) => `${shell} Filling: ${filling}.`;
const jam = (fruit: string) => macaron(`${fruit}, sugar, fruit pectin, lemon juice`);

export const RECIPES = {
  raspberry: jam('raspberries'),
  apricot: jam('apricots'),
  lemon: macaron('lemon juice, sugar, EGG yolk, butter (MILK), lemon zest'),
  pistachio: macaron(`PISTACHIOS, cream (MILK), ${white}, sea salt`),
  'earl-grey': macaron(`cream (MILK), ${white}, black tea, natural bergamot oil`),
  blackcurrant: jam('blackcurrants'),
  rose: macaron('butter (MILK), sugar, EGG white, rose water'),
  vanilla: macaron('butter (MILK), sugar, EGG white, vanilla seeds'),
  'salted-caramel': macaron('sugar, cream (MILK), butter (MILK), sea salt'),
  'dark-chocolate': macaron(`cream (MILK), ${dark}, cocoa powder`),
  'butter-sables': 'WHEAT flour, butter (MILK), sugar, EGG yolk, sea salt.',
  'jam-windows': 'WHEAT flour, butter (MILK), raspberry jam (raspberries, sugar, fruit pectin, lemon juice), ground ALMONDS, icing sugar, EGG yolk.',
  florentines: `ALMONDS, ${dark}, sugar, butter (MILK), HAZELNUTS, candied orange peel, cream (MILK), honey, WHEAT flour.`,
  'cats-tongues': `butter (MILK), icing sugar, EGG white, WHEAT flour, ${dark}.`,
} as const;
