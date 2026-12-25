// Writes .store-version when the shop's public information changed since the
// last build (.github/workflows/refresh.yml runs it once a day).
import { createHash } from 'node:crypto';
import fs from 'node:fs';

const file = '.env.production';
if (!fs.existsSync(file)) {
  console.log('This website is not connected to a shop yet, so there is nothing to refresh.');
  process.exit(0);
}
const env = Object.fromEntries(fs.readFileSync(file, 'utf8').split('\n').filter((l) => /^VITE_\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const read = async (name) => {
  const r = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/rpc/shop_${name}`, { method: 'POST', headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY, 'content-type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`The shop did not answer (${r.status}). Try again later.`);
  return (await r.json()).data;
};
const [info, content] = [await read('store_info'), await read('content')];
const version = createHash('sha256').update(JSON.stringify([info, content.revision])).digest('hex').slice(0, 16);
const known = fs.existsSync('.store-version') ? fs.readFileSync('.store-version', 'utf8').trim() : '';
if (version === known) console.log('Nothing changed.');
else {
  fs.writeFileSync('.store-version', `${version}\n`);
  console.log('The shop changed: the website will be built again.');
}
