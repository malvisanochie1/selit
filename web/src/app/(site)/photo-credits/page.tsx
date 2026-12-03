import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/PageHeader';
import { ALL_PHOTOS } from '@/config/photos';

export const metadata: Metadata = {
  title: 'Photo credits',
  description: 'The photographers whose work appears on Selit.',
};

export default function PhotoCreditsPage() {
  return (
    <div className="container-page max-w-3xl">
      <PageHeader
        eyebrow="Credits"
        title="Photo credits"
        description="Photos around the site come from Wikimedia Commons and are used under their free licences. Photos on listings belong to the people who posted them."
        crumbs={[{ href: '/', label: 'Home' }]}
      />
      <ul className="divide-y divide-line rounded-3xl border border-line bg-surface">
        {ALL_PHOTOS.map((photo) => (
          <li
            key={photo.src}
            className="flex flex-col gap-0.5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <span className="text-ink-900">{photo.alt}</span>
            <span className="text-sm text-ink-500">
              <a
                href={photo.credit.source}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-700 hover:underline"
              >
                {photo.credit.author}
              </a>{' '}
              · {photo.credit.licence}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
