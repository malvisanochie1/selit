import { BadgeCheck, MapPinned, ShieldCheck } from 'lucide-react';
import Image from 'next/image';

import { Logo } from '@/components/layout/Logo';
import { SampleModeBanner } from '@/components/layout/SampleModeBanner';
import { PHOTOS } from '@/config/photos';

const POINTS = [
  { icon: BadgeCheck, text: 'Real students, verified sellers' },
  { icon: MapPinned, text: 'Meet at public spots near campus' },
  { icon: ShieldCheck, text: 'Numbers stay private until you sign in' },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SampleModeBanner />
      <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
        <main id="main" className="flex flex-col px-[max(1.25rem,6%)] py-6 sm:py-8">
          <Logo />
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            {children}
          </div>
        </main>
        <aside className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col lg:justify-end">
          <Image src={PHOTOS.auth.src} alt="" fill priority sizes="52vw" className="object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/75 to-ink-950/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-20 size-[26rem] rounded-full bg-brand-500/25 blur-3xl"
          />
          <div className="relative max-w-lg">
            <p className="font-display text-5xl leading-[1.02] font-semibold tracking-tight">
              The marketplace that knows your campus.
            </p>
            <ul className="mt-10 space-y-4">
              {POINTS.map((point) => (
                <li key={point.text} className="flex items-center gap-3 text-lg text-ink-200">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-white/10 text-glow">
                    <point.icon className="size-5" />
                  </span>
                  {point.text}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
