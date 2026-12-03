// Loads or removes the demo listings in the live Supabase project.
//
//   node backend/seed/load-demo.mjs load     add ~140 items, 6 rooms and their sellers
//   node backend/seed/load-demo.mjs remove   delete every demo account and all it posted
//
// Needs SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ACCESS_TOKEN and
// SUPABASE_PROJECT_REF in the environment (the GitHub workflow passes them).

import { randomBytes } from 'node:crypto';

import {
  AGENTS,
  APARTMENT_PHOTOS,
  APARTMENTS,
  DEMO_DOMAIN,
  ITEMS,
  photosFor,
  SCHOOLS,
  SELLERS,
} from './demo-data.mjs';

const clean = (value) => (value ?? '').trim();
const url = clean(process.env.SUPABASE_URL).replace(/\/+$/, '');
const serviceKey = clean(process.env.SUPABASE_SERVICE_ROLE_KEY);
const accessToken = clean(process.env.SUPABASE_ACCESS_TOKEN);
const projectRef = clean(process.env.SUPABASE_PROJECT_REF);
const action = process.argv[2];

if (!url || !serviceKey || !accessToken || !projectRef) {
  throw new Error('Supabase secrets are missing.');
}
if (action !== 'load' && action !== 'remove') {
  throw new Error('Use "load" or "remove".');
}

const sql = (value) => `'${String(value).replace(/'/g, "''")}'`;
const emailOf = (key) => `${key}@${DEMO_DOMAIN}`;
const userId = (key) => `(select id from auth.users where email = ${sql(emailOf(key))})`;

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
  return body;
}

async function createAccount(key, fullName) {
  const headers = {
    apikey: serviceKey,
    ...(serviceKey.startsWith('sb_') ? {} : { Authorization: `Bearer ${serviceKey}` }),
    'Content-Type': 'application/json',
  };
  const response = await fetch(`${url}/auth/v1/admin/users`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      email: emailOf(key),
      // Demo accounts are never signed into, so the password is random and discarded.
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

const demoIds = `(select id from auth.users where email like ${sql(`%@${DEMO_DOMAIN}`)})`;

if (action === 'remove') {
  await runSql(`delete from auth.users where email like ${sql(`%@${DEMO_DOMAIN}`)};`);
  console.log('Demo accounts and everything they posted were removed.');
  process.exit(0);
}

for (const seller of SELLERS) await createAccount(seller.key, seller.name);
for (const agent of AGENTS) await createAccount(agent.key, agent.name);

const schoolPool = SCHOOLS.flatMap((school) => Array(school.weight).fill(school));
const statements = [
  // Loading again replaces the previous demo set instead of duplicating it.
  `delete from public.listings where seller_id in ${demoIds};`,
  `delete from public.apartments where agent_id in ${demoIds};`,
];

SELLERS.forEach((seller, index) => {
  const school = schoolPool[index % schoolPool.length];
  statements.push(
    `update public.profiles set role = 'seller', school = ${sql(school.name)}, department = ${sql(seller.department)},
       verification_status = ${sql(seller.verified ? 'verified' : 'unverified')},
       created_at = now() - interval '120 days'
     where id = ${userId(seller.key)};`,
  );
});

AGENTS.forEach((agent) => {
  statements.push(
    `update public.profiles set role = 'seller', verification_status = 'verified', bio = ${sql(`${agent.agency}. Verified agent.`)},
       created_at = now() - interval '200 days'
     where id = ${userId(agent.key)};`,
  );
});

let position = 0;
for (const [category, items] of Object.entries(ITEMS)) {
  items.forEach(([title, price, condition, description], index) => {
    const seller = SELLERS[position % SELLERS.length];
    const school = schoolPool[position % schoolPool.length];
    const photos = photosFor(category, index);
    // Listings need at least 20 characters of description.
    const details =
      description.length >= 20 ? description : `${description} Inspect it at the meet-up spot.`;
    const spot = [
      `Main gate, ${school.short}`,
      `Campus security post, ${school.short}`,
      `Library entrance, ${school.short}`,
    ][position % 3];
    statements.push(
      `insert into public.listings (seller_id, title, description, price, category, condition, school, meetup_spot, photo_paths)
       values (${userId(seller.key)}, ${sql(title)}, ${sql(details)}, ${price}, ${sql(category)}, ${sql(condition)},
               ${sql(school.name)}, ${sql(spot)}, array[${(photos.length ? photos : ['']).map(sql).join(', ')}]);`,
    );
    position += 1;
  });
}

APARTMENTS.forEach((apartment, index) => {
  const agent = AGENTS.find((candidate) => candidate.key === apartment.agent);
  const school = SCHOOLS[apartment.school];
  statements.push(
    `insert into public.apartments (agent_id, agency_name, title, description, type, rent_per_year, agency_fee, caution_fee,
       school, area, distance_to_campus, amenities, photo_paths)
     values (${userId(apartment.agent)}, ${sql(agent.agency)}, ${sql(apartment.title)},
       ${sql(`${apartment.title}. Clean, secure and close to ${school.short}. Inspection any day before 5pm with the agent.`)},
       ${sql(apartment.type)}, ${apartment.rent}, ${apartment.agencyFee}, ${apartment.cautionFee}, ${sql(school.name)},
       ${sql(apartment.area)}, ${sql(apartment.distance)}, array[${apartment.amenities.map(sql).join(', ')}],
       array[${APARTMENT_PHOTOS[index].map(sql).join(', ')}]);`,
  );
});

// Demo items skip the new-seller review queue and get realistic posting dates.
statements.push(
  `update public.listings set status = 'active', review_reason = null,
     created_at = now() - (random() * interval '20 days'), views_count = floor(random() * 120)::int
   where seller_id in ${demoIds};`,
  `update public.apartments set status = 'available', is_confirmed = true,
     last_renewed_at = now() - (random() * interval '5 days'), views_count = floor(random() * 300)::int
   where agent_id in ${demoIds};`,
);

await runSql(statements.join('\n'));
const counts = await runSql(
  `select (select count(*) from public.listings where seller_id in ${demoIds}) as items,
          (select count(*) from public.apartments where agent_id in ${demoIds}) as apartments;`,
);
console.log(`Demo data loaded: ${counts}`);
