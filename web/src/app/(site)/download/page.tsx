import { Download, ShieldCheck, Smartphone, Zap } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';

import { PageHeader } from '@/components/layout/PageHeader';
import { Reveal } from '@/components/motion/Reveal';
import { buttonStyles } from '@/components/ui/button-styles';

export const metadata: Metadata = {
  title: 'Get the app',
  description: 'Download Selit for Android: buy, sell and find a room near your campus.',
};

const APK_PATH = '/selit.apk';

const STEPS = [
  {
    title: 'Download',
    text: 'Tap the button above. The file is about 125 MB, so use Wi-Fi if you can.',
  },
  {
    title: 'Allow the install',
    text: 'Open the file. If your phone asks, allow installs from your browser ("Install unknown apps").',
  },
  { title: 'Install and open', text: 'Tap Install, then Open. Sign in with your Selit account.' },
];

const PERKS = [
  { icon: Zap, text: 'Updates arrive by themselves' },
  { icon: ShieldCheck, text: 'Fingerprint sign-in and app lock' },
  { icon: Smartphone, text: 'Post items straight from your camera' },
];

const SCREENS = [
  { src: '/images/app/home.webp', alt: 'Selit app home screen' },
  { src: '/images/app/apartment.webp', alt: 'A room in the Selit app' },
  { src: '/images/app/sell.webp', alt: 'Posting an item in the Selit app' },
];

export default function DownloadPage() {
  return (
    <div className="container-page">
      <PageHeader
        eyebrow="Get the app"
        title="Selit in your pocket."
        description="The full marketplace on your Android phone. iPhone users can use the website, it works the same."
        crumbs={[{ href: '/', label: 'Home' }]}
      />
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <a
            href={APK_PATH}
            className={buttonStyles({ size: 'lg', className: 'w-full sm:w-auto' })}
          >
            <Download /> Download for Android
          </a>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink-600">
            {PERKS.map((perk) => (
              <li key={perk.text} className="flex items-center gap-2">
                <perk.icon className="size-4 text-brand-600" /> {perk.text}
              </li>
            ))}
          </ul>
          <ol className="mt-10 space-y-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-700">
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold text-ink-900">{step.title}</p>
                  <p className="mt-0.5 text-ink-500">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
        <div className="relative mx-auto flex w-full max-w-xl justify-center gap-3 sm:gap-5">
          {SCREENS.map((screen, index) => (
            <Reveal
              key={screen.src}
              index={index}
              className={index === 1 ? 'w-[34%] -translate-y-6' : 'w-[30%] translate-y-4'}
            >
              <div className="overflow-hidden rounded-[1.6rem] border-4 border-ink-900 bg-ink-900 shadow-float">
                <Image
                  src={screen.src}
                  alt={screen.alt}
                  width={780}
                  height={1688}
                  sizes="(min-width: 1024px) 200px, 30vw"
                  className="h-auto w-full"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
