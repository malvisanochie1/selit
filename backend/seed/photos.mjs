// Finds freely licensed photos on Wikimedia Commons and copies them into
// Supabase Storage, so demo listings never depend on someone else's server.

const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT = 'SelitDemoLoader/1.0 (malvisanochie97@gmail.com)';
const MAX_BYTES = 1_900_000;

const used = new Set();

/** Returns up to `count` photo candidates for a search, best match first. */
async function search(query, count) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: '12',
    gsrsearch: `${query} filetype:bitmap`,
    prop: 'imageinfo',
    iiprop: 'url|mime|size|extmetadata',
    iiextmetadatafilter: 'LicenseShortName|Artist',
    iiurlwidth: '800',
  });
  const response = await fetch(`${COMMONS}?${params}`, { headers: { 'User-Agent': USER_AGENT } });
  if (!response.ok) return [];
  const pages = Object.values((await response.json()).query?.pages ?? {});

  return pages
    .sort((a, b) => a.index - b.index)
    .map((page) => ({ title: page.title, info: page.imageinfo?.[0] }))
    .filter(({ info }) => {
      if (!info?.thumburl || !['image/jpeg', 'image/png'].includes(info.mime)) return false;
      const ratio = info.width / info.height;
      return info.width >= 500 && ratio > 0.6 && ratio < 1.9 && !used.has(info.thumburl);
    })
    .slice(0, count)
    .map(({ title, info }) => ({
      url: info.thumburl,
      credit: {
        file: title,
        page: info.descriptionurl,
        licence: info.extmetadata?.LicenseShortName?.value ?? '',
        author: (info.extmetadata?.Artist?.value ?? '').replace(/<[^>]+>/g, '').trim(),
      },
    }));
}

async function download(url) {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  const type = response.headers.get('content-type') ?? '';
  if (!response.ok || !/^image\/(jpeg|png)/.test(type)) return null;
  const bytes = Buffer.from(await response.arrayBuffer());
  return bytes.length > MAX_BYTES ? null : { bytes, type: type.split(';')[0] };
}

export function createPhotoStore({ url, serviceKey }) {
  const headers = {
    apikey: serviceKey,
    ...(serviceKey.startsWith('sb_') ? {} : { Authorization: `Bearer ${serviceKey}` }),
  };
  const credits = [];

  async function upload(bucket, path, file) {
    // The free plan limits bursts of uploads, so busy answers are retried with a pause.
    for (let attempt = 1; ; attempt += 1) {
      const response = await fetch(`${url}/storage/v1/object/${bucket}/${path}`, {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': file.type,
          'x-upsert': 'true',
          'cache-control': 'max-age=31536000',
        },
        body: file.bytes,
      });
      if (response.ok) return;
      const busy = response.status === 429 || response.status >= 500;
      if (!busy || attempt === 6)
        throw new Error(`Upload of ${path} failed (${response.status}): ${await response.text()}`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }

  return {
    credits,

    /**
     * Copies up to `count` photos for a search into `bucket` under `folder`.
     * Tops up from `fallbackUrls` until there are at least `minimum` photos.
     */
    async copy({ bucket, folder, name, query, count, minimum = 1, fallbackUrls = [] }) {
      const candidates = await search(query, count).catch(() => []);
      const paths = [];
      const save = async (file, credit) => {
        const path = `${folder}/${name}-${paths.length + 1}.${file.type === 'image/png' ? 'png' : 'jpg'}`;
        await upload(bucket, path, file);
        credits.push({ path, ...credit });
        paths.push(path);
      };
      for (const candidate of candidates) {
        const file = await download(candidate.url).catch(() => null);
        if (!file) continue;
        used.add(candidate.url);
        await save(file, candidate.credit);
      }
      for (const fallbackUrl of fallbackUrls) {
        if (paths.length >= minimum) break;
        const file = await download(fallbackUrl).catch(() => null);
        if (file)
          await save(file, {
            file: 'Unsplash photo',
            page: fallbackUrl,
            licence: 'Unsplash License',
            author: '',
          });
      }
      return paths;
    },

    /** Deletes every file inside the given owner folders. */
    async clear(bucket, folders) {
      for (const folder of folders) {
        const list = await fetch(`${url}/storage/v1/object/list/${bucket}`, {
          method: 'POST',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prefix: `${folder}/`, limit: 1000 }),
        });
        if (!list.ok) continue;
        const names = (await list.json()).map((item) => `${folder}/${item.name}`);
        if (names.length === 0) continue;
        await fetch(`${url}/storage/v1/object/${bucket}`, {
          method: 'DELETE',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prefixes: names }),
        });
      }
    },
  };
}

/** Runs `task` over `items` with a few requests in flight at once. */
export async function inBatches(items, size, task) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await task(items[index], index);
      }
    }),
  );
  return results;
}
