import Image from 'next/image';

import { Reveal } from '@/components/motion/Reveal';
import type { Photo } from '@/config/photos';
import { cn } from '@/lib/cn';

type PhotoBannerProps = {
  photo: Photo;
  className?: string;
  priority?: boolean;
};

/** A wide, rounded photo that sits under a page heading. */
export function PhotoBanner({ photo, className, priority }: PhotoBannerProps) {
  return (
    <Reveal
      className={cn(
        'relative mb-10 aspect-[16/10] overflow-hidden rounded-[2rem] bg-ink-100 sm:mb-14 sm:aspect-[21/9]',
        className,
      )}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        priority={priority}
        sizes="(min-width: 1280px) 1200px, 100vw"
        className="object-cover"
      />
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-black/5 ring-inset" />
    </Reveal>
  );
}
