# Make it yours

Open this folder in Claude Code and paste one request at a time. Replace the
parts in [brackets]. After each one, look at the demo. If you do not like it,
say so: *Undo that and try something calmer.*

Most of this can also be done later in the dashboard, without Claude. The table
at the end says which.

## 1. The name

> This shop is now called [name]. We sell [what, in one sentence] to [who].
> Replace Frillou everywhere: the logo, page titles, emails, the sample
> settings and the policies. Keep the design. Show me the home page when done.

## 2. The words

> Rewrite the words on the home page for [name]. We sound [plain / warm /
> dry / playful]. Use only facts I give you: [two or three true facts]. No
> superlatives and nothing you cannot know.

## 3. The colours

> Change the accent colour to [colour or code]. The pink of the pictures is
> `--pink` in `src/store.css`; set it to the ground of your own pictures. The
> dark colour (Look of the shop, Accent) is used for text, buttons and the
> footer. Check that every
> text is still easy to read.

## 4. My products

> Replace the sample products with mine. Here is my list: [paste names, prices,
> sizes or versions, stock and a description for each]. Ask me about anything
> missing. Do not make anything up.

## 5. My pictures

> Use the pictures in the folder [folder]. Match them to the products by file
> name, prepare them for the web, and describe each one for people who cannot
> see it. Everything stands on one pink, `#f9c1cb`. Portraits and cut ones are
> upright (4:5, 1600 px). A box is photographed from straight above and must show
> as many pieces as its size says. For the box that fills, each flavour needs a
> picture of six in a row from above (19:4). The first screen has a wide picture
> (22:5, 2400 px) and an upright one for phones (15:28), with the place of every
> flavour in percent.

## 6. Delivery and payment

> We ship to [countries] for [prices], free above [amount]. People can pay by
> [bank transfer / on delivery / at pickup]. Prices include [tax and rate, or
> none]. Update the sample settings, and tell me what to enter in the dashboard.

## 7. A box that fills row by row, and allergens with one source

> Replace the flavours with mine. For each one write the full ingredients with
> every allergen in CAPITALS, and add its portrait, its cut picture and a picture
> of six in a row from above. Then write my own sentence about traces in 'Your
> rules'. Run `node scripts/check-allergens.mjs` and show me its list before you
> go on: I want to compare it with my recipes.

## In the dashboard instead

| To change | Go to |
| --- | --- |
| Words and pictures on the pages, the colour, the type | **Website** |
| Products, prices, stock, collections | **Products** |
| Delivery prices, taxes, ways to pay, your address, opening or pausing the shop | **Settings** |

If you change the same thing in both places, the dashboard wins on the live website.
