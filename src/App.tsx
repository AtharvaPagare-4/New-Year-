import { type CSSProperties, type MouseEvent, useCallback, useRef } from 'react';
import { FamilyCard, type FamilyMemberMessage } from './components/FamilyCard';
import { FireworksCanvas, type FireworksCanvasHandle } from './components/FireworksCanvas';

const FAMILY_MESSAGES: FamilyMemberMessage[] = [
  {
    id: 'bandya',
    title: 'BANDYA',
    message: `The best sister ❤️

Love you bachaa. Carry my legacy forward like you already are. Keep ROCKING!!!

DADA is your biggest supporter.`,
    accentHex: '#e8a8bc',
    glowRgba: 'rgba(232, 168, 188, 0.22)',
    borderHoverRgba: 'rgba(232, 168, 188, 0.42)',
    fireworkPalette: ['#ff9eb8', '#ffd6e2', '#fff3e0'],
  },
  {
    id: 'bhullaaa',
    title: 'BHULLAAA',
    message: `Keep forgiving my mistakes. I promise you I will make it worthwhile and make you PROUD.

LOVE you PAPA BEAR! ❤️

P.S. - GYM la jaa pls (LA PERTE) 😂`,
    accentHex: '#e6c27a',
    glowRgba: 'rgba(230, 194, 122, 0.24)',
    borderHoverRgba: 'rgba(230, 194, 122, 0.46)',
    fireworkPalette: ['#ffd98a', '#ffbf5e', '#fff5dc'],
  },
  {
    id: 'goli',
    title: 'GOLI',
    message: `I love you GOLI ❤️

Tuzha hathacha jevan khup miss kartoy. I love you mumma... khup athvan yete tujhi...

LOVE you MOMMA BEAR ❤️`,
    accentHex: '#e8ac8c',
    glowRgba: 'rgba(232, 172, 140, 0.22)',
    borderHoverRgba: 'rgba(232, 172, 140, 0.42)',
    fireworkPalette: ['#ffb48c', '#ffd9c2', '#fff4e6'],
  },
];

interface FloatingSparkle {
  id: number;
  top: string;
  left: string;
  size: number;
  duration: string;
  delay: string;
  color: string;
}

const FLOATING_SPARKLES: FloatingSparkle[] = [
  { id: 1, top: '12%', left: '14%', size: 10, duration: '5.6s', delay: '0s', color: '#f7dca4' },
  { id: 2, top: '20%', left: '84%', size: 8, duration: '6.8s', delay: '1.1s', color: '#fff3d6' },
  { id: 3, top: '34%', left: '8%', size: 7, duration: '7.4s', delay: '2.3s', color: '#e8a8bc' },
  { id: 4, top: '28%', left: '91%', size: 10, duration: '6.2s', delay: '0.6s', color: '#f5d590' },
  { id: 5, top: '46%', left: '18%', size: 6, duration: '8.1s', delay: '1.9s', color: '#fff8ea' },
  { id: 6, top: '42%', left: '78%', size: 7, duration: '5.9s', delay: '3.1s', color: '#e8ac8c' },
  { id: 7, top: '16%', left: '48%', size: 6, duration: '7.2s', delay: '2.7s', color: '#fae4b5' },
  { id: 8, top: '54%', left: '89%', size: 6, duration: '6.5s', delay: '1.4s', color: '#fff2cf' },
  { id: 9, top: '60%', left: '6%', size: 8, duration: '7.8s', delay: '0.8s', color: '#f0cc86' },
];

export default function App() {
  const fireworksRef = useRef<FireworksCanvasHandle | null>(null);

  const handleLaunchFireworks = useCallback(() => {
    fireworksRef.current?.launchVolley(5);
  }, []);

  const handleCardSelect = useCallback((member: FamilyMemberMessage) => {
    fireworksRef.current?.launchVolley(2, member.fireworkPalette);
  }, []);

  const handleSkyClick = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('button, [role="button"], article')) return;
    fireworksRef.current?.launchAt(event.clientX, event.clientY);
  }, []);

  return (
    <div
      onClick={handleSkyClick}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between bg-black text-stone-100"
    >
      {/* Twinkling starfield & celebratory fireworks canvas */}
      <FireworksCanvas ref={fireworksRef} />

      {/* Subtle floating sparkles */}
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden="true">
        {FLOATING_SPARKLES.map((s) => (
          <svg
            key={s.id}
            width={s.size}
            height={s.size}
            viewBox="0 0 24 24"
            fill="none"
            className="animate-sparkle-float absolute"
            style={
              {
                top: s.top,
                left: s.left,
                '--sparkle-duration': s.duration,
                '--sparkle-delay': s.delay,
              } as CSSProperties
            }
          >
            <path
              d="M12 0C12.7 7.6 16.4 11.3 24 12C16.4 12.7 12.7 16.4 12 24C11.3 16.4 7.6 12.7 0 12C7.6 11.3 11.3 7.6 12 0Z"
              fill={s.color}
            />
          </svg>
        ))}
      </div>

      {/* Main centered New Year greeting */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pt-16 pb-12 text-center sm:px-10 sm:pt-20 sm:pb-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[22rem] w-[min(92vw,48rem)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(235, 194, 110, 0.16) 0%, rgba(0, 0, 0, 0) 68%)',
          }}
        />

        <div className="animate-fade-up relative flex flex-col items-center">
          <span
            className="mb-3 text-base font-normal tracking-[0.42em] text-amber-200/75 tabular-nums sm:mb-4 sm:text-xl"
            style={{ fontFamily: 'var(--font-serif-display)' }}
          >
            2027
          </span>
          <h1
            className="heading-glow max-w-5xl text-balance font-normal uppercase tracking-[0.18em] sm:tracking-[0.22em]"
            style={{
              fontSize: 'clamp(2.35rem, 6.4vw, 5.75rem)',
              lineHeight: 1.12,
            }}
          >
            HAPPY NEW YEAR
          </h1>
        </div>

        <div className="animate-fade-up relative mt-9 sm:mt-11" style={{ animationDelay: '120ms' }}>
          <button
            type="button"
            onClick={handleLaunchFireworks}
            className="group inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-full border border-amber-200/22 bg-white/[0.02] px-7 py-2.5 text-[0.78rem] font-normal tracking-[0.24em] text-amber-100/82 uppercase backdrop-blur-sm transition-[transform,border-color,background-color,box-shadow,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-amber-200/50 hover:bg-amber-200/[0.06] hover:text-amber-50 hover:shadow-[0_0_24px_rgba(240,198,116,0.16)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200/70 sm:px-8"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-[18px] w-[18px] text-amber-200/80 transition-[transform,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:rotate-12 group-hover:text-amber-100"
            >
              {/* Primary delicate starburst rays */}
              <path
                d="M12 2.5V7.5M12 16.5V21.5M2.5 12H7.5M16.5 12H21.5"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinecap="round"
              />
              {/* Secondary diagonal rays */}
              <path
                d="M5.6 5.6L8.8 8.8M15.2 15.2L18.4 18.4M18.4 5.6L15.2 8.8M8.8 15.2L5.6 18.4"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.72"
              />
              {/* Subtle spark tips */}
              <circle cx="12" cy="1.7" r="0.65" fill="currentColor" opacity="0.85" />
              <circle cx="22.3" cy="12" r="0.65" fill="currentColor" opacity="0.85" />
              <circle cx="1.7" cy="12" r="0.65" fill="currentColor" opacity="0.85" />
              <circle cx="12" cy="22.3" r="0.65" fill="currentColor" opacity="0.85" />
              <circle cx="4.8" cy="4.8" r="0.5" fill="currentColor" opacity="0.6" />
              <circle cx="19.2" cy="4.8" r="0.5" fill="currentColor" opacity="0.6" />
              <circle cx="4.8" cy="19.2" r="0.5" fill="currentColor" opacity="0.6" />
              <circle cx="19.2" cy="19.2" r="0.5" fill="currentColor" opacity="0.6" />
              {/* Tiny glowing core */}
              <circle cx="12" cy="12" r="0.9" fill="currentColor" />
            </svg>
            <span>Launch Fireworks</span>
          </button>
        </div>
      </main>

      {/* Three personal family message cards */}
      <section
        aria-label="New Year messages for family"
        className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-8 sm:px-8 sm:pb-10 lg:px-10"
      >
        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3 lg:gap-7">
          {FAMILY_MESSAGES.map((member, index) => (
            <FamilyCard
              key={member.id}
              member={member}
              onSelect={handleCardSelect}
              animationDelayMs={200 + index * 90}
            />
          ))}
        </div>
      </section>

      <footer className="relative z-10 px-6 pb-8 text-center sm:pb-10">
        <p
          className="text-xs tracking-[0.22em] text-amber-100/55"
          style={{ fontFamily: 'var(--font-serif-display)' }}
        >
          From Atharva
        </p>
      </footer>
    </div>
  );
}
