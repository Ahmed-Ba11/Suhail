// Resolves place_id only (Text Search, IDs-only field mask). Never prints the key; stores nothing from Google but the id.
// Usage: node scripts/lookup-place-ids.mjs queries.json  -> prints [{q, ids:[...], status:[...]}]
import fs from 'node:fs';
const env = fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8');
const key = (env.match(/^GOOGLE_MAPS_SERVER_KEY=(.*)$/m) || [])[1]?.trim().replace(/^["']|["']$/g, '');
if (!key) { console.error('missing key'); process.exit(1); }
const qs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = [];
for (const q of qs) {
  const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'places.id,places.businessStatus' },
    body: JSON.stringify({ textQuery: q, languageCode: 'ar', regionCode: 'SA', pageSize: 3 }),
  });
  const j = await r.json();
  if (j.error) { out.push({ q, error: j.error.status + ' ' + (j.error.message || '').slice(0, 120) }); continue; }
  out.push({ q, ids: (j.places || []).map(p => p.id), status: (j.places || []).map(p => p.businessStatus) });
}
console.log(JSON.stringify(out, null, 1));
