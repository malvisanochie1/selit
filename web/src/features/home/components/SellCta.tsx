import { ArrowRight, Camera, Tag, Users } from 'lucide-react';
import Image from 'next/image';

import { Reveal } from '@/components/motion/Reveal';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { PHOTOS } from '@/config/photos';

const STEPS = [
  { icon: Camera, text: 'Snap a few photos' },
  { icon: Tag, text: 'Set a fair price' },
  { icon: Users, text: 'Students nearby reach out' },
];

export function SellCta() {
  return (
    <section className="container-page py-10">
      <Reveal className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 px-6 py-14 text-white sm:px-12 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-glow/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 size-72 rounded-full bg-amber-400/25 blur-3xl"
        />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h2 className="max-w-xl text-3xl leading-[1.05] font-semibold sm:text-5xl">
              Graduating? Turn your hostel things into cash.
            </h2>
            <p className="mt-4 text-lg text-brand-50/90">
              Listing is free and takes about two minutes. The next set of freshers is already
              looking.
            </p>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
              {STEPS.map((step) => (
                <li
                  key={step.text}
                  className="flex items-center gap-2 text-sm font-semibold text-white/95"
                >
                  <step.icon className="size-4" />
                  {step.text}
                </li>
              ))}
            </ul>
            <ButtonLink href="/sell" variant="accent" size="lg" className="mt-9">
              List an item for free <ArrowRight />
            </ButtonLink>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-float ring-4 ring-white/15 lg:aspect-[4/5]">
            <Image
              src={PHOTOS.sell.src}
              alt={PHOTOS.sell.alt}
              fill
              sizes="(min-width: 1024px) 420px, 90vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
