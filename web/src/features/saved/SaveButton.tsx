'use client';

import { Heart } from 'lucide-react';
import * as m from 'motion/react-m';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { EASE_OUT } from '@/components/motion/motion.constants';
import { cn } from '@/lib/cn';

import { useSavedListings } from './use-saved-listings';

const BURST = [
  { x: -46, y: -70, emoji: '💕', size: '1.25rem', delay: 0 },
  { x: -8, y: -118, emoji: '💖', size: '1.75rem', delay: 0.05 },
  { x: 34, y: -84, emoji: '💗', size: '1.4rem', delay: 0.1 },
  { x: -26, y: -150, emoji: '❤️', size: '1.1rem', delay: 0.16 },
  { x: 52, y: -136, emoji: '💞', size: '1.2rem', delay: 0.2 },
];

type Burst = { key: number; x: number; y: number };

type SaveButtonProps = {
  listingId: string;
  title: string;
  variant?: 'overlay' | 'outline';
  className?: string;
};

/**
 * Saves an item to this device. Saving pops a big heart with small hearts
 * drifting up over the page, drawn above every card so nothing clips them.
 */
export function SaveButton({ listingId, title, variant = 'overlay', className }: SaveButtonProps) {
  const { isSaved, toggle } = useSavedListings();
  const [burst, setBurst] = useState<Burst | null>(null);
  const saved = isSaved(listingId);

  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(() => setBurst(null), 1500);
    return () => window.clearTimeout(timer);
  }, [burst]);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        const box = event.currentTarget.getBoundingClientRect();
        if (toggle(listingId)) {
          setBurst({ key: Date.now(), x: box.left + box.width / 2, y: box.top + box.height / 2 });
        } else {
          setBurst(null);
        }
      }}
      className={cn(
        'relative flex size-10 cursor-pointer items-center justify-center rounded-full transition-[background-color,transform] duration-[440ms] ease-out-soft active:scale-90',
        variant === 'overlay'
          ? 'bg-white/90 text-ink-800 shadow-card backdrop-blur hover:bg-white'
          : 'border border-line-strong bg-surface text-ink-700 hover:border-ink-300',
        className,
      )}
    >
      <m.span
        key={saved ? `on-${burst?.key ?? 0}` : 'off'}
        initial={saved ? { scale: 0.4 } : false}
        animate={{ scale: [0.4, 1.3, 1] }}
        transition={{ duration: 0.55, ease: EASE_OUT, times: [0, 0.55, 1] }}
        className="flex"
      >
        <Heart className={cn('size-[1.15rem]', saved && 'fill-danger-500 text-danger-500')} />
      </m.span>
      {burst ? createPortal(<HeartBurst {...burst} />, document.body) : null}
    </button>
  );
}

function HeartBurst({ x, y }: Burst) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none fixed z-[100] size-0"
      style={{ left: x, top: y }}
    >
      <m.span
        className="absolute -top-8 -left-8 flex size-16 items-center justify-center text-5xl"
        initial={{ opacity: 0, scale: 0.3, y: 0 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.3, 1.25, 1, 0.9], y: [0, -24, -40, -60] }}
        transition={{ duration: 1.1, ease: EASE_OUT, times: [0, 0.3, 0.7, 1] }}
      >
        ❤️
      </m.span>
      {BURST.map((piece) => (
        <m.span
          key={piece.emoji}
          className="absolute -top-3 -left-3 leading-none"
          style={{ fontSize: piece.size }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 0], x: piece.x, y: piece.y, scale: [0.4, 1.1, 0.9] }}
          transition={{ duration: 1.3, delay: piece.delay, ease: EASE_OUT }}
        >
          {piece.emoji}
        </m.span>
      ))}
    </span>
  );
}
