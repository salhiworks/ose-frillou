# Frillou

Ten macaron flavours by the row of six, gift boxes of 10, 12 and 24, and
biscuits by weight, from €9.50 to €56. This is a complete online shop: the
website your customers see, a
checkout, order emails, and a private dashboard at `/admin/` where you run it.
Frillou is a made-up brand. You turn it into yours.

- **Try it first.** `npm install`, then `npm run dev`. The whole shop runs on
  your computer with sample orders. Nothing you do there is real or sent.
- **Make it yours.** [CUSTOMIZE.md](CUSTOMIZE.md) has requests you can paste into Claude.
- **Open it for real.** Follow the steps below. Claude does the technical part.

## What you need

| Account | What it does | Cost to start |
| --- | --- | --- |
| [Claude](https://claude.com) | Changes the shop and runs the setup for you | Your plan |
| [Supabase](https://supabase.com) | Products, orders and your sign-in | Free to learn. Use Pro before you take real orders: a free project can pause and has no backups |
| [Resend](https://resend.com) | Order emails | Free for up to 100 a day |
| [Hostinger](https://www.hostinger.com) | Puts the website online, at your own address | A web hosting plan |

Stripe (cards), Cloudflare Turnstile (extra bot protection) and GitHub (a
private copy of your files) are optional.
Without Stripe, customers can pay by bank transfer, on delivery or at pickup.

## From this folder to an open shop

**1. Get your own copy.** On GitHub, press **Code**, then **Download
ZIP**. You don't need an account. Extract it and open the folder in Claude
Code. (Do you use GitHub? Then you can press **Use this template** and
make the new repository private.)

**2. See it.** Tell Claude: *Install this shop and open the demo.*

**3. Make it yours.** Name, colours, words, pictures, products:
[CUSTOMIZE.md](CUSTOMIZE.md). You can also do this later in the dashboard.

**4. Make the project that holds your shop.** In Supabase, press **New
project**. Give this shop a project of its own, choose the region nearest your
customers, and keep the database password in your password manager. You will
not need to type it anywhere.

**5. Let Claude set it up.** Tell Claude: *Set up my shop. My website address
will be https://www.example.com.* Claude runs one command, shows you what it
will do, and asks before it changes anything. A browser window opens once, so
you can sign in to Supabase yourself.

**6. Add yourself as the owner.** In Supabase: **Authentication, Users, Add
user, Create new user**. Use the same email as your Supabase account and a long
password, and leave **Auto Confirm User** on. (If you forget the password,
Supabase emails a link, and it only writes to people in your Supabase team.)
Then tell Claude: *I added myself. My email is …*

**7. Turn on email.** In Resend, add your domain and create an API key that can
only send. In Supabase: **Edge Functions, Secrets**, add it with the name
`RESEND_API_KEY`. Never paste the key into a chat. Then tell Claude: *Email is
ready. Send it from orders@example.com.*

**8. Put the website online.** Tell Claude: *Pack this website as a ZIP for
Hostinger, with package.json at the top. Keep .env.production. Leave out
node_modules, dist, .git and anything private.* In Hostinger: **Websites, Add
website, Web app**. Choose your domain, then **Upload your files**, and select
the ZIP. Build command `npm run build`, output folder `dist`, Node.js 22 or
newer. If the address is not the one from step 5, tell Claude the new one, ask
it to run setup again, and upload a new ZIP. (With GitHub: ask Claude to save
your changes there, and choose **Import your Git repository** instead.)

**9. Open the shop.** Go to `/admin/` on your website and sign in. You add a
second sign-in step with an authenticator app, and the dashboard lists what is
left: your address, delivery prices, how people pay, your policies. Place the
test order it offers, look at the emails, then open the shop.

If a step stops halfway, do it again. Setup continues where it stopped.

## Day to day

Everything daily happens in the dashboard: orders, products, stock, prices,
words and pictures. Shoppers see changes at once.

Search engines read the pages that were written when the website was last
built. After you change products or prices, open your website in Hostinger,
press **Redeploy** and choose **Use previous files**.

If Hostinger builds from your GitHub repository, this happens by itself:
`.github/workflows/refresh.yml` looks once a day whether your shop changed and,
if so, asks for a new build. To do it now: GitHub, **Actions, Refresh the
website, Run workflow**.

## Before you take real orders

- Replace every product, picture and policy: Frillou's are samples.
- Read your delivery, returns, privacy and terms pages. They are a starting
  point, not legal advice.
- Card payments are **not yet verified against real Stripe** in this version.
  Leave them off until the release notes say otherwise.
- Pictures: `PHOTOS.md` says where each came from and what you may do with it.

Made with the Online Store Engine by [Profit Studio](https://profitstudio.app).
The code is under the MIT License. The photographs are not: they keep their
photographers' licenses, listed in `PHOTOS.md`.
