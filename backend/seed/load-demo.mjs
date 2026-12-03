// Loads or removes the demo data in the live Supabase project.
//
//   node backend/seed/load-demo.mjs load     about 210 items with photos, 10 rooms, sellers,
//                                           reviews, reports and two sign-in accounts for testers
//   node backend/seed/load-demo.mjs remove   delete every demo account, everything it posted
//                                           and its photos
//
// Needs SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ACCESS_TOKEN and
// SUPABASE_PROJECT_REF. DEMO_PASSWORD sets the password of the two tester
// accounts; DEMO_WHATSAPP (optional) is the number every demo seller shows.

import { randomBytes } from 'node:crypto';
import { appendFileSync } from 'node:fs';

import {
  AGENTS,
  APARTMENTS,
  DEMO_DOMAIN,
  FALLBACK_PHOTOS,
  ITEMS,
  PENDING_ITEMS,
  SCHOOLS,
  SELLERS,
  TESTERS,
} from './demo-data.mjs';
import { createPhotoStore, inBatches } from './photos.mjs';

const clean = (value) => (value ?? '').trim();
const url = clean(process.env.SUPABASE_URL).replace(/\/+$/, '');
const serviceKey = clean(process.env.SUPABASE_SERVICE_ROLE_KEY);
const accessToken = clean(process.env.SUPABASE_ACCESS_TOKEN);
const projectRef = clean(process.env.SUPABASE_PROJECT_REF);
const demoPassword = clean(process.env.DEMO_PASSWORD);
const demoWhatsapp = clean(process.env.DEMO_WHATSAPP).replace(/\D/g, '').replace(/^0/, '234');
const action = process.argv[2];

if (!url || !serviceKey || !accessToken || !projectRef) {
  throw new Error('Supabase secrets are missing.');
}
if (action !== 'load' && action !== 'remove') {
  throw new Error('Use "load" or "remove".');
}

const authHeaders = {
  apikey: serviceKey,
  ...(serviceKey.startsWith('sb_') ? {} : { Authorization: `Bearer ${serviceKey}` }),
  'Content-Type': 'application/json',
};
const sql = (value) => `'${String(value).replace(/'/g, "''")}'`;
const emailOf = (key) => `${key}@${DEMO_DOMAIN}`;
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
const demoIds = `(select id from auth.users where email like ${sql(`%@${DEMO_DOMAIN}`)})`;
const summary = (line) =>
  process.env.GITHUB_STEP_SUMMARY && appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);

async function runSql(query) {
  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    },
  );
  const body = await response.text();
  if (!response.ok)
    throw new Error(`Database query failed (${response.status}): ${body.slice(0, 400)}`);
  return JSON.parse(body);
}

async function createAccount(key, fullName) {
  const response = await fetch(`${url}/auth/v1/admin/users`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      email: emailOf(key),
      password: randomBytes(24).toString('base64url'),
      email_confirm: true,
      user_metadata: { full_name: fullName, account_type: 'seller' },
    }),
  });
  if (!response.ok && response.status !== 422) {
    throw new Error(
      `Could not create ${emailOf(key)} (${response.status}): ${await response.text()}`,
    );
  }
}

async function setPassword(id, password) {
  const response = await fetch(`${url}/auth/v1/admin/users/${id}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ password }),
  });
  if (!response.ok)
    throw new Error(`Could not set a password (${response.status}): ${await response.text()}`);
}

const store = createPhotoStore({ url, serviceKey });
const existing = await runSql(
  `select id from auth.users where email like ${sql(`%@${DEMO_DOMAIN}`)};`,
);
await store.clear(
  'listing-photos',
  existing.map((row) => row.id),
);
await store.clear(
  'apartment-photos',
  existing.map((row) => row.id),
);

if (action === 'remove') {
  await runSql(`delete from auth.users where email like ${sql(`%@${DEMO_DOMAIN}`)};`);
  console.log('Demo accounts, everything they posted and their photos were removed.');
  process.exit(0);
}

// --- Accounts ---------------------------------------------------------------

const people = [...SELLERS, ...AGENTS, ...TESTERS];
for (const person of people) await createAccount(person.key, person.name);

const rows = await runSql(
  `select id, email from auth.users where email like ${sql(`%@${DEMO_DOMAIN}`)};`,
);
const idOf = Object.fromEntries(rows.map((row) => [row.email.split('@')[0], row.id]));

if (demoPassword.length >= 8) {
  for (const tester of TESTERS) await setPassword(idOf[tester.key], demoPassword);
} else {
  console.log('DEMO_PASSWORD is not set, so the tester accounts cannot be signed into yet.');
}

// --- Photos -----------------------------------------------------------------

const schoolPool = SCHOOLS.flatMap((school) => Array(school.weight).fill(school));

const listings = [];
for (const [category, items] of Object.entries(ITEMS)) {
  for (const item of items) {
    const position = listings.length;
    // Every 24th item belongs to the tester, so their own shop is full too.
    const owner = position % 24 === 3 ? 'tester' : SELLERS[position % SELLERS.length].key;
    listings.push({
      owner,
      category,
      item,
      school: schoolPool[position % schoolPool.length],
      position,
    });
  }
}
const pending = PENDING_ITEMS.map(([owner, category, item], index) => ({
  owner,
  category,
  item,
  school: SCHOOLS[0],
  position: index,
}));

console.log(
  `Copying photos for ${listings.length + pending.length} items and ${APARTMENTS.length} rooms...`,
);
const listingPhotos = await inBatches(
  [...listings, ...pending],
  6,
  ({ owner, category, item }, index) =>
    store.copy({
      bucket: 'listing-photos',
      folder: idOf[owner],
      name: `demo-${index}-${slug(item[0])}`,
      query: item[4],
      count: 2,
      fallbackUrls: [FALLBACK_PHOTOS[category]],
    }),
);
const apartmentPhotos = await inBatches(APARTMENTS, 4, (apartment, index) =>
  store.copy({
    bucket: 'apartment-photos',
    folder: idOf[apartment.agent],
    name: `demo-room-${index}`,
    query: apartment.query,
    count: 3,
    minimum: 2,
    fallbackUrls: FALLBACK_PHOTOS.apartment,
  }),
);
const missing =
  listingPhotos.filter((paths) => paths.length < 1).length +
  apartmentPhotos.filter((paths) => paths.length < 2).length;
if (missing) throw new Error(`${missing} items have no photo. Run the workflow again.`);

// --- Database rows ----------------------------------------------------------

const userId = (key) => sql(idOf[key]);
const array = (values) => `array[${values.map(sql).join(', ')}]::text[]`;
const statements = [
  // Loading again replaces the previous demo set instead of duplicating it.
  `delete from public.reviews where seller_id in ${demoIds} or reviewer_id in ${demoIds};`,
  `delete from public.reports where reporter_id in ${demoIds};`,
  `delete from public.verifications where user_id in ${demoIds};`,
  `delete from public.listings where seller_id in ${demoIds};`,
  `delete from public.apartments where agent_id in ${demoIds};`,
];

SELLERS.forEach((seller, index) => {
  statements.push(
    `update public.profiles set role = 'seller', school = ${sql(schoolPool[index % schoolPool.length].name)},
       department = ${sql(seller.department)}, status = 'active',
       verification_status = ${sql(seller.verified ? 'verified' : 'unverified')}, created_at = now() - interval '120 days'
     where id = ${userId(seller.key)};`,
  );
});
AGENTS.forEach((agent) => {
  statements.push(
    `update public.profiles set role = 'seller', status = 'active', verification_status = 'verified',
       bio = ${sql(`${agent.agency}. Verified agent.`)}, created_at = now() - interval '200 days'
     where id = ${userId(agent.key)};`,
  );
});
TESTERS.forEach((tester) => {
  statements.push(
    `update public.profiles set role = ${sql(tester.role)}, status = 'active', verification_status = 'verified',
       school = ${sql(SCHOOLS[0].name)}, department = ${sql(tester.department)},
       bio = 'Demo account for testing Selit.', created_at = now() - interval '60 days'
     where id = ${userId(tester.key)};`,
  );
});
if (/^234[789][01]\d{8}$/.test(demoWhatsapp)) {
  for (const person of people) {
    statements.push(
      `insert into public.profile_contacts (profile_id, whatsapp) values (${userId(person.key)}, ${sql(demoWhatsapp)})
       on conflict (profile_id) do update set whatsapp = excluded.whatsapp;`,
    );
  }
}

const insertListing = ({ owner, category, item, school, position }, photos) => {
  const [title, price, condition, description] = item;
  const details =
    description.length >= 20 ? description : `${description} Inspect it at the meet-up spot.`;
  const spot = [
    `Main gate, ${school.short}`,
    `Campus security post, ${school.short}`,
    `Library entrance, ${school.short}`,
  ][position % 3];
  return `insert into public.listings (seller_id, title, description, price, category, condition, school, meetup_spot, photo_paths)
    values (${userId(owner)}, ${sql(title)}, ${sql(details)}, ${price}, ${sql(category)}, ${sql(condition)},
            ${sql(school.name)}, ${sql(spot)}, ${array(photos)});`;
};
listings.forEach((listing, index) => statements.push(insertListing(listing, listingPhotos[index])));

APARTMENTS.forEach((apartment, index) => {
  const agent = AGENTS.find((candidate) => candidate.key === apartment.agent);
  const school = SCHOOLS[apartment.school];
  statements.push(
    `insert into public.apartments (agent_id, agency_name, title, description, type, rent_per_year, agency_fee, caution_fee,
       school, area, distance_to_campus, amenities, photo_paths)
     values (${userId(apartment.agent)}, ${sql(agent.agency)}, ${sql(apartment.title)},
       ${sql(`${apartment.title}. Clean, secure and close to ${school.short}. Inspection any day before 5pm with the agent.`)},
       ${sql(apartment.type)}, ${apartment.rent}, ${apartment.agencyFee}, ${apartment.cautionFee}, ${sql(school.name)},
       ${sql(apartment.area)}, ${sql(apartment.distance)}, ${array(apartment.amenities)}, ${array(apartmentPhotos[index])});`,
  );
});

// Demo items skip the new-seller queue and get realistic posting dates.
statements.push(
  `update public.listings set status = 'active', review_reason = null,
     created_at = now() - (random() * interval '20 days'), views_count = floor(random() * 120)::int
   where seller_id in ${demoIds};`,
  `update public.apartments set status = 'available', is_confirmed = true,
     last_renewed_at = now() - (random() * interval '5 days'), views_count = floor(random() * 300)::int
   where agent_id in ${demoIds};`,
  // Two of the tester's items are already sold, so the sold state can be seen.
  `update public.listings set status = 'sold' where id in (
     select id from public.listings where seller_id = ${userId('tester')} order by created_at limit 2);`,
);

// Things waiting for the admin: suspicious items, a verification and open reports.
pending.forEach((listing, index) => {
  statements.push(insertListing(listing, listingPhotos[listings.length + index]));
  statements.push(
    `update public.listings set status = 'pending', review_reason = ${sql(
      listing.owner === 'kelvin' ? 'Price is far below similar items' : 'New seller',
    )} where seller_id = ${userId(listing.owner)} and title = ${sql(listing.item[0])};`,
  );
});
statements.push(
  `update public.profiles set verification_status = 'pending' where id = ${userId('emeka')};`,
  `insert into public.verifications (user_id, id_type, id_number_last4, id_number_hash, status)
   values (${userId('emeka')}, 'nin', '4821', ${sql(`demo-${randomBytes(8).toString('hex')}`)}, 'pending');`,
  `insert into public.reports (reporter_id, target_type, target_id, reason, details)
   select ${userId('tester')}, 'listing', id, 'upfront-payment', 'Seller asked me to pay before seeing the laptop.'
   from public.listings where seller_id = ${userId('kelvin')} and title = 'Brand new laptop, sealed box';`,
  `insert into public.reports (reporter_id, target_type, target_id, reason, details)
   values (${userId('chioma')}, 'user', ${userId('kelvin')}, 'scam', 'Kept asking for a transfer before meeting.');`,
  `insert into public.reports (reporter_id, target_type, target_id, reason, details)
   select ${userId('tobi')}, 'apartment', id, 'already-taken', 'I went for inspection and someone already lives there.'
   from public.apartments where agent_id = ${userId('agent-grace')} order by created_at limit 1;`,
);

// Reviews make seller ratings and the review section real.
const REVIEWS = [
  [
    'tester',
    'chioma',
    5,
    'Item was exactly as described. Met at the main gate, very smooth.',
    'Thank you! Enjoy it.',
  ],
  ['tester', 'blessing', 4, 'Good condition, she was a few minutes late but friendly.', null],
  ['tester', 'amaka', 5, 'Very honest seller. Showed me everything before I paid.', null],
  ['tester', 'tobi', 5, 'Laptop works perfectly, charger included as promised.', null],
  ['tester', 'joy', 4, 'Nice bag, small scratch she told me about before.', null],
  ['tester', 'daniel', 3, 'Fine item but took long to reply on WhatsApp.', null],
  ['tester', 'emeka', 4, 'Fair price, tested the fan right there.', null],
  ['tester', 'kelvin', 2, 'Asked me to pay before meeting. I refused and he later agreed.', null],
  ['chioma', 'tester', 5, 'Quick reply and the item was clean. Recommended.', 'Thanks Chioma!'],
  ['tobi', 'tester', 5, 'Very honest, showed me the receipt.', null],
  ['joy', 'tester', 4, 'Good seller, met at the library.', null],
  ['amaka', 'chioma', 5, 'Bought pots from her, all perfect.', null],
  ['blessing', 'tobi', 4, 'Laptop battery was as he said.', null],
  ['joy', 'amaka', 5, 'Kind and patient.', null],
  ['daniel', 'blessing', 5, 'Books in great shape.', null],
  ['emeka', 'joy', 4, 'Shoes fit well, thanks.', null],
  ['amaka', 'tobi', 5, 'Honest and on time.', null],
  ['kelvin', 'chioma', 4, 'Smooth meet-up at the gate.', null],
];
for (const [reviewer, seller, rating, comment, reply] of REVIEWS) {
  statements.push(
    `insert into public.reviews (reviewer_id, seller_id, rating, comment, seller_reply, seller_replied_at, created_at)
     values (${userId(reviewer)}, ${userId(seller)}, ${rating}, ${sql(comment)}, ${reply ? sql(reply) : 'null'},
             ${reply ? 'now()' : 'null'}, now() - (random() * interval '30 days'));`,
  );
}

await runSql(statements.join('\n'));

const [counts] = await runSql(
  `select (select count(*) from public.listings where seller_id in ${demoIds} and status = 'active') as active_items,
          (select count(*) from public.listings where seller_id in ${demoIds} and status = 'pending') as pending_items,
          (select count(distinct category) from public.listings where seller_id in ${demoIds}) as categories,
          (select count(*) from public.apartments where agent_id in ${demoIds}) as rooms,
          (select count(*) from public.reviews where seller_id in ${demoIds}) as reviews;`,
);
console.log('Demo data loaded:', counts);

summary('## Demo data loaded\n');
summary(
  Object.entries(counts)
    .map(([key, value]) => `- ${key.replace('_', ' ')}: ${value}`)
    .join('\n'),
);
summary(
  `\n**Tester:** ${emailOf('tester')}  \n**Admin:** ${emailOf('admin')}  \nPassword: the DEMO_PASSWORD secret.\n`,
);
summary('### Photo credits (Wikimedia Commons)\n');
summary('| File | Licence | Author |\n| --- | --- | --- |');
for (const credit of store.credits) {
  summary(
    `| [${credit.file.replace(/\|/g, '')}](${credit.page}) | ${credit.licence} | ${credit.author.replace(/\|/g, '').slice(0, 60)} |`,
  );
}
