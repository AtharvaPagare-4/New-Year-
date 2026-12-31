import type { CSSProperties } from 'react';

export interface FamilyMemberMessage {
  id: string;
  title: string;
  message: string;
  accentHex: string;
  glowRgba: string;
  borderHoverRgba: string;
  fireworkPalette: string[];
}

interface FamilyCardProps {
  member: FamilyMemberMessage;
  onSelect: (member: FamilyMemberMessage) => void;
  animationDelayMs?: number;
}

export function FamilyCard({ member, onSelect, animationDelayMs = 0 }: FamilyCardProps) {
  const accentVars = {
    '--card-accent': member.accentHex,
    '--card-glow': member.glowRgba,
    '--card-border-hover': member.borderHoverRgba,
    animationDelay: `${animationDelayMs}ms`,
  } as CSSProperties;

  return (
    <article
      style={accentVars}
      onClick={() => onSelect(member)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(member);
        }
      }}
      aria-label={`${member.title} message card. Press to launch matching fireworks.`}
      className="animate-fade-up group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0b0b0c]/88 p-7 text-left backdrop-blur-sm transition-[transform,border-color,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[var(--card-border-hover)] hover:bg-[#101012]/92 hover:shadow-[0_20px_50px_-18px_var(--card-glow),0_0_0_1px_var(--card-border-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--card-accent)] sm:p-8"
    >
      {/* Subtle coordinated ambient sheen on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(ellipse 80% 100% at 50% 0%, var(--card-glow), transparent 72%)',
        }}
      />

      <header className="relative z-10 mb-5">
        <h2
          className="text-lg font-medium tracking-[0.22em] transition-colors duration-300 sm:text-[1.2rem]"
          style={{
            fontFamily: 'var(--font-serif-display)',
            color: 'var(--card-accent)',
          }}
        >
          {member.title}
        </h2>
        <div
          aria-hidden="true"
          className="mt-3.5 h-px w-10 origin-left transition-[transform,opacity] duration-300 ease-out group-hover:scale-x-150"
          style={{
            background: 'linear-gradient(90deg, var(--card-accent), transparent)',
            opacity: 0.72,
          }}
        />
      </header>

      <p className="relative z-10 whitespace-pre-line text-[0.95rem] leading-[1.72] tracking-[0.01em] text-stone-200/92">
        {member.message}
      </p>
    </article>
  );
}
