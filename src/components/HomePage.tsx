import { motion } from 'motion/react';
import {
  ArrowRight,
  Lock,
  Mic,
  Music,
  ShieldCheck,
  Sparkles,
  Stamp,
  Wand2,
} from 'lucide-react';
import atelierHero from '../assets/images/atelier_hero_1798258603432.jpg';
import { getFestivalArtOverride } from '../data/festivalArt';
import { CARD_TEMPLATES } from '../data/cardTemplates';
import { OCCASIONS, type OccasionSpec } from '../data/occasions';
import { getLocalizedOccasionCopy } from '../data/occasionTranslations';
import type { LanguageCode } from '../i18n/translations';
import { LanguageSelector } from './LanguageSelector';

interface HomePageProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onEnterStudio: (occasion?: OccasionSpec) => void;
  onPreviewEnvelope: () => void;
}

const FEATURE_PILLARS = [
  {
    icon: Stamp,
    title: 'Molten Wax Seal & Foley Audio',
    description:
      'Break a sculpted 3D metallic wax seal with synthesized ripping, cotton paper rustle, and bouncy spring-physics sticker stamps.',
  },
  {
    icon: Mic,
    title: 'Voice Note Greetings & Music Box',
    description:
      'Attach a personal spoken audio message recorded right in your browser alongside 11 festival-matched Web Audio melodies.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero-Key Privacy & Security',
    description:
      '100% client-side with zero API keys, strict URL/MIME/prototype sanitization, offline PWA caching, and local drafts storage.',
  },
];

export function HomePage({
  language,
  onLanguageChange,
  onEnterStudio,
  onPreviewEnvelope,
}: HomePageProps) {
  const featuredFallbackImage = CARD_TEMPLATES[0].imageSrc;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#040914] text-slate-100">
      {/* Subtle Top Ambient Header */}
      <header className="relative z-30 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 px-4 py-5 sm:px-8">
        <span className="font-display text-xl font-semibold tracking-wide text-amber-100 sm:text-2xl whitespace-nowrap">
          Atelier Greetings
        </span>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector language={language} onChange={onLanguageChange} />
          <button
            type="button"
            onClick={() => onEnterStudio()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e5ba62] via-[#f4d78e] to-[#d9a646] px-4 text-xs font-semibold text-[#111927] shadow-[0_10px_26px_-10px_rgba(232,190,98,0.55)] transition-all hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            <span>Open Studio</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Full-Bleed Editorial Hero Stage */}
      <section className="relative mx-auto w-full max-w-[1200px] px-4 pt-2 pb-16 sm:px-8 sm:pb-24">
        <div className="relative overflow-hidden rounded-[28px] border border-amber-200/20 shadow-[0_32px_90px_-30px_rgba(0,0,0,0.9)]">
          <img
            src={atelierHero}
            alt="Luxury velvet greeting card envelopes with embossed gold wax seals and calligraphy pen"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#040814]/92 via-[#050c1d]/76 to-[#040814]/45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#040814]/88 via-transparent to-[#040814]/40"
          />

          <div className="relative z-10 flex min-h-[480px] flex-col justify-center px-6 py-16 sm:min-h-[540px] sm:px-12 lg:max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="font-ui text-[11px] font-semibold tracking-[0.26em] text-amber-300 uppercase"
            >
              Year-Round Digital Stationery Studio
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display mt-4 text-4xl font-semibold leading-[1.06] tracking-tight text-amber-50 sm:text-6xl"
            >
              Cards sealed in molten gold, alive with voice &amp; song.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-[46ch] text-sm leading-relaxed text-slate-200/90 sm:text-base"
            >
              Craft interactive keepsake cards for 13 global festivals and milestones—complete with
              realistic wax-crack audio, spring sticker stamps, personal voice note greetings,
              metallic foils, and offline privacy.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => onEnterStudio()}
                className="inline-flex min-h-[50px] items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#e5ba62] via-[#f4d78e] to-[#d9a646] px-6 text-sm font-semibold text-[#111927] shadow-[0_14px_34px_-12px_rgba(232,190,98,0.65)] transition-all hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <Wand2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Create a Greeting Card</span>
              </button>

              <button
                type="button"
                onClick={onPreviewEnvelope}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-xl border border-amber-200/35 bg-[#071122]/80 px-5 text-sm font-medium text-amber-100 backdrop-blur-md transition-colors hover:border-amber-300/70 hover:bg-amber-300/15 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <Sparkles className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>Preview Wax Seal</span>
              </button>
            </motion.div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-amber-100/75">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                100% Private &amp; Offline
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Music className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                11 Festival Melodies
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mic className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                Voice Note Greetings
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 13-Occasion Interactive Showcase Grid */}
      <section
        aria-labelledby="occasions-showcase-title"
        className="mx-auto w-full max-w-[1200px] px-4 pb-20 sm:px-8"
      >
        <div className="flex flex-col items-start justify-between gap-3 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-ui text-[11px] font-semibold tracking-[0.22em] text-amber-300 uppercase">
              Every Celebration of the Year
            </p>
            <h2
              id="occasions-showcase-title"
              className="font-display mt-1.5 text-3xl font-semibold text-amber-50 sm:text-4xl"
            >
              Choose a Festival or Milestone
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-slate-300/85 sm:text-sm">
            Pick an occasion to open the studio with matching artwork, countdown timer, music box melody, and sticker stamps.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OCCASIONS.map((occ) => {
            const art = getFestivalArtOverride(occ.id);
            const imgSrc = art?.imageSrc ?? featuredFallbackImage;
            const loc =
              occ.id === 'christmas'
                ? occ
                : getLocalizedOccasionCopy(occ.id, language, occ);

            return (
              <button
                key={occ.id}
                type="button"
                onClick={() => onEnterStudio(occ)}
                className="group relative flex min-h-[188px] flex-col justify-end overflow-hidden rounded-2xl border border-white/12 p-5 text-start transition-all duration-300 hover:-translate-y-1 hover:border-amber-200/55 hover:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.85)] focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <img
                  src={imgSrc}
                  alt={`${occ.label} greeting card collection`}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#040914]/92 via-[#040914]/45 to-[#040914]/15"
                />
                <div className="relative z-10">
                  <span
                    className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase"
                    style={{ color: occ.accentHex }}
                  >
                    {loc.shortLabel}
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-amber-50">
                    {loc.headline}
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-amber-200/90 opacity-90 transition-transform group-hover:translate-x-1">
                    <span>Customize card</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Signature Craft & Security Pillars */}
      <section className="mx-auto w-full max-w-[1200px] px-4 pb-20 sm:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {FEATURE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-amber-200/15 bg-[#081326]/80 p-6 backdrop-blur-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-300/12 text-amber-200">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-4 text-2xl font-semibold text-amber-50">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300/85 sm:text-sm">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Minimal Editorial Footer */}
      <footer className="mx-auto w-full max-w-[1200px] border-t border-white/10 px-4 py-8 text-xs text-slate-400 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-display text-sm text-amber-100/80">
            Atelier Greetings — Handcrafted Digital Keepsakes for Every Celebration
          </p>
          <button
            type="button"
            onClick={() => onEnterStudio()}
            className="min-h-[40px] font-medium text-amber-200 transition-colors hover:text-amber-100"
          >
            Launch Card Studio →
          </button>
        </div>
      </footer>
    </div>
  );
}
