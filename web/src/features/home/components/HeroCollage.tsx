'use client';

import { BadgeCheck, CheckCheck, MapPin, ShieldCheck } from 'lucide-react';
import * as m from 'motion/react-m';
import Image from 'next/image';

import { EASE_OUT } from '@/components/motion/motion.constants';
import { Avatar } from '@/components/ui/Avatar';

const MATTRESS_PHOTO =
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=70';
const ROOM_PHOTO =
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=70';

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 40, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 1, ease: EASE_OUT, delay },
});

/** A calm, drifting preview of what people find on Selit. */
export function HeroCollage() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[27rem] w-full max-w-[32rem] select-none sm:h-[30rem] lg:h-[34rem]"
    >
      <m.div {...enter(0.35)} className="absolute top-6 left-0 w-[58%] sm:w-[64%]">
        <div className="animate-drift overflow-hidden rounded-[1.75rem] bg-surface shadow-float ring-1 ring-line">
          <div className="relative aspect-[4/3] bg-canvas">
            <Image
              src={MATTRESS_PHOTO}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 330px, 60vw"
              className="object-cover"
            />
            <span className="absolute top-3 left-3 rounded-full bg-ink-900/80 px-2.5 py-1 text-xs font-semibold text-white">
              Good
            </span>
          </div>
          <div className="p-3 sm:p-4">
            <p className="font-display text-lg font-bold text-ink-900 sm:text-2xl">₦28,000</p>
            <p className="mt-1 truncate text-xs font-medium text-ink-700 sm:text-sm">
              6×4 foam mattress
            </p>
            <p className="mt-2 flex items-center gap-1 text-xs text-ink-500">
              <MapPin className="size-3.5" /> DSPG · Main gate
              <BadgeCheck className="size-3.5 text-brand-600" />
            </p>
          </div>
        </div>
      </m.div>

      <m.div {...enter(0.55)} className="absolute top-0 right-0 w-[48%] sm:w-[52%]">
        <div className="animate-drift overflow-hidden rounded-[1.75rem] bg-ink-900 text-white shadow-float [animation-delay:-3s]">
          <div className="relative aspect-[5/3]">
            <Image
              src={ROOM_PHOTO}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 270px, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink-900" />
          </div>
          <div className="p-3 sm:p-4">
            <p className="text-[0.65rem] font-semibold tracking-wide text-ink-300 uppercase">
              Self-contain
            </p>
            <p className="mt-1 font-display text-base font-bold sm:text-xl">
              ₦180,000<span className="font-sans text-xs font-medium text-ink-300"> / yr</span>
            </p>
            <p className="mt-1 truncate text-[0.7rem] text-ink-300 sm:text-xs">
              5 min walk to DSPG
            </p>
          </div>
        </div>
      </m.div>

      <m.div
        {...enter(0.8)}
        className="absolute right-0 bottom-20 w-[60%] sm:right-2 sm:bottom-24 lg:bottom-28"
      >
        <div className="animate-drift space-y-2 [animation-delay:-5s]">
          <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-[#dcf8c6] px-3 py-2 text-xs text-ink-900 shadow-card sm:px-3.5 sm:text-sm">
            Is the mattress still available?
          </div>
          <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-surface px-3 py-2 text-xs text-ink-900 shadow-card ring-1 ring-line sm:px-3.5 sm:text-sm">
            Yes 🙂 Meet at the main gate by 4?
            <CheckCheck className="ml-1.5 inline size-4 text-info-500" />
          </div>
        </div>
      </m.div>

      <m.div {...enter(1)} className="absolute bottom-2 left-0 sm:bottom-6 sm:left-4">
        <div className="flex animate-drift items-center gap-3 rounded-2xl bg-surface px-3 py-2.5 shadow-float ring-1 ring-line [animation-delay:-2s] sm:px-4 sm:py-3">
          <Avatar name="Ada Okafor" size={36} />
          <div>
            <p className="flex items-center gap-1 text-sm font-semibold text-ink-900">
              Ada Okafor <BadgeCheck className="size-4 text-brand-600" />
            </p>
            <p className="flex items-center gap-1 text-xs text-ink-500">
              <ShieldCheck className="size-3.5 text-brand-600" /> ID verified seller
            </p>
          </div>
        </div>
      </m.div>
    </div>
  );
}
