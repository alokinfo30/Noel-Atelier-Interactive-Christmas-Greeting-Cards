import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Mail, Sparkles, Sticker } from 'lucide-react';
import {
  CARD_TEMPLATES,
  getTemplateById,
} from './data/cardTemplates';
import type { MetallicFoilId } from './data/metallicFoils';
import {
  MAX_PLACED_STICKERS,
  type PlacedSticker,
  type StickerType,
} from './data/stickerStamps';
import {
  TRANSLATIONS,
  detectBrowserLanguage,
  getLanguageMeta,
  type LanguageCode,
  type PhotoFrameStyle,
} from './i18n/translations';
import {
  buildCompactCardUrl,
  parseCardUrlParams,
  shortenCardUrl,
} from './utils/compactShareUrl';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { TwinklingFairyLights } from './components/TwinklingFairyLights';
import { GreetingCard3D } from './components/GreetingCard3D';
import { CustomizationPanel } from './components/CustomizationPanel';
import { TemplateGallery } from './components/TemplateGallery';
import { LuxuryEnvelopeIntro } from './components/LuxuryEnvelopeIntro';
import { SantaSleighOverlay } from './components/SantaSleighOverlay';
import { MusicJukebox } from './components/MusicJukebox';
import { LanguageSelector } from './components/LanguageSelector';
import { ChristmasCountdownBanner } from './components/ChristmasCountdownBanner';
import { StickerStampDrawer } from './components/StickerStampDrawer';
import { ShareCardModal } from './components/ShareCardModal';
import { CHRISTMAS_SONGS, ChristmasJukebox } from './utils/christmasJukebox';

interface InitialCardState {
  recipientName: string;
  senderName: string;
  message: string;
  couponText: string;
  cardId: number;
  songId: number;
  language: LanguageCode;
  stickers: PlacedSticker[];
  foilFinish: MetallicFoilId;
  openedFromSharedLink: boolean;
}

function readInitialStateFromUrl(): InitialCardState {
  const browserLang = detectBrowserLanguage();

  if (typeof window === 'undefined') {
    const t = TRANSLATIONS[browserLang];
    return {
      recipientName: 'Priya',
      senderName: 'Rahul',
      message: t.defaultWish,
      couponText: t.defaultCoupon,
      cardId: 1,
      songId: 1,
      language: browserLang,
      stickers: [],
      foilFinish: 'gold',
      openedFromSharedLink: false,
    };
  }

  const parsed = parseCardUrlParams(window.location.search);
  const language: LanguageCode = parsed?.language ?? browserLang;
  const t = TRANSLATIONS[language];

  if (!parsed) {
    return {
      recipientName: 'Priya',
      senderName: 'Rahul',
      message: t.defaultWish,
      couponText: t.defaultCoupon,
      cardId: 1,
      songId: 1,
      language,
      stickers: [],
      foilFinish: 'gold',
      openedFromSharedLink: false,
    };
  }

  let parsedCardId = 1;
  if (
    typeof parsed.cardId === 'number' &&
    CARD_TEMPLATES.some((tmpl) => tmpl.id === parsed.cardId)
  ) {
    parsedCardId = parsed.cardId;
  } else if ('cardParam' in parsed && parsed.cardParam) {
    const numericId = Number.parseInt(parsed.cardParam, 10);
    if (
      !Number.isNaN(numericId) &&
      CARD_TEMPLATES.some((tmpl) => tmpl.id === numericId)
    ) {
      parsedCardId = numericId;
    } else {
      const matchedSlug = CARD_TEMPLATES.find(
        (tmpl) => tmpl.slug === parsed.cardParam
      );
      if (matchedSlug) {
        parsedCardId = matchedSlug.id;
      }
    }
  }

  let parsedSongId = 1;
  if (
    typeof parsed.songId === 'number' &&
    CHRISTMAS_SONGS.some((s) => s.id === parsed.songId)
  ) {
    parsedSongId = parsed.songId;
  } else if ('songParam' in parsed && parsed.songParam) {
    const numSong = Number.parseInt(parsed.songParam, 10);
    if (!Number.isNaN(numSong) && CHRISTMAS_SONGS.some((s) => s.id === numSong)) {
      parsedSongId = numSong;
    }
  }

  return {
    recipientName: parsed.recipientName ?? 'Priya',
    senderName: parsed.senderName ?? 'Rahul',
    message: parsed.message ?? t.defaultWish,
    couponText: parsed.couponText ?? t.defaultCoupon,
    cardId: parsedCardId,
    songId: parsedSongId,
    language,
    stickers: parsed.stickers ?? [],
    foilFinish: parsed.foilFinish ?? 'gold',
    openedFromSharedLink:
      parsed.hasSharedData && Boolean(parsed.recipientName?.trim()),
  };
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below for sandboxed iframe permissions
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const initial = useMemo(() => readInitialStateFromUrl(), []);

  const [language, setLanguage] = useState<LanguageCode>(initial.language);
  const [recipientName, setRecipientName] = useState(initial.recipientName);
  const [senderName, setSenderName] = useState(initial.senderName);
  const [message, setMessage] = useState(initial.message);
  const [couponText, setCouponText] = useState(initial.couponText);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoFrameStyle, setPhotoFrameStyle] = useState<PhotoFrameStyle>('polaroid');
  const [photoCaption, setPhotoCaption] = useState('');
  const [foilFinish, setFoilFinish] = useState<MetallicFoilId>(initial.foilFinish);
  const [selectedCardId, setSelectedCardId] = useState(initial.cardId);
  const [copied, setCopied] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [isShortening, setIsShortening] = useState(false);
  const [resolvedShareUrl, setResolvedShareUrl] = useState<string | null>(null);
  const [isShortened, setIsShortened] = useState(false);

  // 3D Velvet Envelope Intro (always shown first on load & shared links)
  const [showEnvelope, setShowEnvelope] = useState(true);

  // Senior-friendly Aa+ Large Text accessibility mode
  const [largeText, setLargeText] = useState(false);

  // Multi-song Christmas Jukebox state
  const [songId, setSongId] = useState(initial.songId);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);

  // Interactive Santa Sleigh & Snowburst state
  const [sleighFlightKey, setSleighFlightKey] = useState(0);
  const [isSleighFlying, setIsSleighFlying] = useState(false);
  const [snowBurstSignal, setSnowBurstSignal] = useState(0);

  // Interactive Sticker Stamp Drawer state
  const [stickers, setStickers] = useState<PlacedSticker[]>(initial.stickers);
  const [stickerDrawerOpen, setStickerDrawerOpen] = useState(false);
  const [activeStamp, setActiveStamp] = useState<StickerType | null>(null);

  const jukeboxRef = useRef<ChristmasJukebox | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const sleighTimerRef = useRef<number | null>(null);
  const cardStageRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[language];
  const langMeta = getLanguageMeta(language);
  const selectedTemplate = useMemo(
    () => getTemplateById(selectedCardId),
    [selectedCardId]
  );

  // Sync HTML lang & dir (automatic RTL for Arabic)
  useEffect(() => {
    document.documentElement.lang = langMeta.code;
    document.documentElement.dir = langMeta.dir;
  }, [langMeta]);

  useEffect(() => {
    const player = new ChristmasJukebox();
    player.setSong(initial.songId);
    jukeboxRef.current = player;

    return () => {
      player.dispose();
      jukeboxRef.current = null;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (sleighTimerRef.current !== null) {
        window.clearTimeout(sleighTimerRef.current);
      }
    };
  }, [initial.songId]);

  const compactShareUrl = useMemo(
    () =>
      buildCompactCardUrl({
        recipientName,
        senderName,
        cardId: selectedCardId,
        songId,
        language,
        message,
        defaultMessage: t.defaultWish,
        couponText,
        defaultCoupon: t.defaultCoupon,
        stickers,
        foilFinish,
      }),
    [
      recipientName,
      senderName,
      selectedCardId,
      songId,
      language,
      message,
      t.defaultWish,
      couponText,
      t.defaultCoupon,
      stickers,
      foilFinish,
    ]
  );

  // Reset cached shortened link whenever the card content changes
  useEffect(() => {
    setResolvedShareUrl(null);
    setIsShortened(false);
  }, [compactShareUrl]);

  const activeShareUrl = resolvedShareUrl ?? compactShareUrl;

  const handleLanguageChange = useCallback(
    (nextLang: LanguageCode) => {
      const prevT = TRANSLATIONS[language];
      const nextT = TRANSLATIONS[nextLang];
      // Update default wish & coupon smoothly if user hasn't customized them
      if (
        message.trim() === prevT.defaultWish.trim() ||
        prevT.presetTexts.some((p) => p.trim() === message.trim())
      ) {
        setMessage(nextT.defaultWish);
      }
      if (couponText.trim() === prevT.defaultCoupon.trim()) {
        setCouponText(nextT.defaultCoupon);
      }
      setLanguage(nextLang);
      setCopied(false);
    },
    [language, message, couponText]
  );

  const handleTogglePlay = useCallback(async () => {
    const player = jukeboxRef.current;
    if (!player) return;

    if (isPlaying) {
      player.stop();
      setIsPlaying(false);
    } else {
      player.setVolume(volume);
      const started = await player.start(songId);
      setIsPlaying(started);
    }
  }, [isPlaying, songId, volume]);

  const handleSelectSong = useCallback(
    async (nextSongId: number) => {
      setSongId(nextSongId);
      setCopied(false);
      const player = jukeboxRef.current;
      if (!player) return;

      player.setSong(nextSongId);
      if (!isPlaying) {
        player.setVolume(volume);
        const started = await player.start(nextSongId);
        setIsPlaying(started);
      }
    },
    [isPlaying, volume]
  );

  const handleNextSong = useCallback(() => {
    const nextId = (songId % CHRISTMAS_SONGS.length) + 1;
    void handleSelectSong(nextId);
  }, [songId, handleSelectSong]);

  const handleVolumeChange = useCallback((nextVol: number) => {
    setVolume(nextVol);
    jukeboxRef.current?.setVolume(nextVol);
  }, []);

  const handleEnvelopeOpenStart = useCallback((reducedMotion: boolean) => {
    void jukeboxRef.current?.playEnvelopeOpenChime(reducedMotion);
  }, []);

  const triggerMagicSnowAndSleigh = useCallback(() => {
    setSnowBurstSignal((prev) => prev + 1);
    setSleighFlightKey((prev) => prev + 1);
    setIsSleighFlying(true);
    void jukeboxRef.current?.playSleighChime();

    if (sleighTimerRef.current !== null) {
      window.clearTimeout(sleighTimerRef.current);
    }
    sleighTimerRef.current = window.setTimeout(() => {
      setIsSleighFlying(false);
    }, 5800);
  }, []);

  const handleCopyLink = useCallback(async () => {
    if (!compactShareUrl) return;

    try {
      window.history.replaceState(null, '', compactShareUrl);
    } catch {
      // Ignore history restrictions in sandboxed environments
    }

    let finalUrl = resolvedShareUrl;
    if (!finalUrl) {
      setIsShortening(true);
      try {
        const result = await shortenCardUrl(compactShareUrl);
        finalUrl = result.url;
        setResolvedShareUrl(result.url);
        setIsShortened(result.isShortened);
      } finally {
        setIsShortening(false);
      }
    }

    await copyTextToClipboard(finalUrl || compactShareUrl);
    setCopied(true);

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 3200);
  }, [compactShareUrl, resolvedShareUrl]);

  const handleShare = useCallback(async () => {
    setShareModalOpen(true);
    await handleCopyLink();
  }, [handleCopyLink]);

  const handlePlaceSticker = useCallback(
    (type: StickerType, x: number, y: number) => {
      setStickers((prev) => {
        if (prev.length >= MAX_PLACED_STICKERS) return prev;
        const rotation = Math.round((Math.random() - 0.5) * 24);
        return [
          ...prev,
          {
            id: `stamp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type,
            x,
            y,
            rotation,
          },
        ];
      });
      setCopied(false);
    },
    []
  );

  const handleQuickPlaceSticker = useCallback(
    (type: StickerType) => {
      const presets = [
        { x: 16, y: 16 },
        { x: 84, y: 16 },
        { x: 14, y: 50 },
        { x: 86, y: 50 },
        { x: 16, y: 84 },
        { x: 84, y: 84 },
        { x: 26, y: 24 },
        { x: 74, y: 24 },
      ];
      const slot = presets[stickers.length % presets.length];
      handlePlaceSticker(type, slot.x, slot.y);
    },
    [stickers.length, handlePlaceSticker]
  );

  const handleMoveSticker = useCallback((id: string, x: number, y: number) => {
    setStickers((prev) =>
      prev.map((item) => (item.id === id ? { ...item, x, y } : item))
    );
    setCopied(false);
  }, []);

  const handleRemoveSticker = useCallback((id: string) => {
    setStickers((prev) => prev.filter((item) => item.id !== id));
    setCopied(false);
  }, []);

  const handleClearStickers = useCallback(() => {
    setStickers([]);
    setCopied(false);
  }, []);

  const handleReset = useCallback(() => {
    setRecipientName('');
    setSenderName('');
    setMessage(t.defaultWish);
    setCouponText(t.defaultCoupon);
    setPhotoDataUrl(null);
    setPhotoFrameStyle('polaroid');
    setPhotoCaption('');
    setFoilFinish('gold');
    setStickers([]);
    setActiveStamp(null);
    setSelectedCardId(1);
    setCopied(false);

    try {
      const cleanUrl = `${window.location.origin}${window.location.pathname}`;
      window.history.replaceState(null, '', cleanUrl);
    } catch {
      // Ignore history restriction
    }
  }, [t.defaultWish, t.defaultCoupon]);

  const handleSelectTemplate = useCallback((templateId: number) => {
    setSelectedCardId(templateId);
    setCopied(false);

    if (cardStageRef.current) {
      const rect = cardStageRef.current.getBoundingClientRect();
      if (rect.top < -120 || rect.top > window.innerHeight * 0.6) {
        cardStageRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    }
  }, []);

  const handleSkyDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (
      target.closest('button, input, textarea, select, a, canvas, [role="button"]')
    ) {
      return;
    }
    triggerMagicSnowAndSleigh();
  };

  return (
    <div
      dir={langMeta.dir}
      onDoubleClick={handleSkyDoubleClick}
      className="relative min-h-screen overflow-x-hidden text-slate-100"
      style={{
        background:
          'radial-gradient(ellipse 80% 55% at 50% -8%, rgba(235, 191, 92, 0.14) 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 88% 32%, rgba(14, 68, 56, 0.42) 0%, transparent 68%), radial-gradient(ellipse 65% 65% at 12% 72%, rgba(18, 43, 86, 0.5) 0%, transparent 72%), linear-gradient(180deg, #050c1b 0%, #071923 48%, #040d18 100%)',
      }}
    >
      {/* Top Festive Twinkling Fairy Lights */}
      <TwinklingFairyLights />

      {/* Continuous Falling Snow + Magic Snowburst Flurries */}
      <SnowfallCanvas burstSignal={snowBurstSignal} />

      {/* Animated Santa Sleigh & Reindeer Flight Overlay */}
      <SantaSleighOverlay
        flightKey={sleighFlightKey}
        isFlying={isSleighFlying}
      />

      {/* 3D Luxury Velvet Envelope Intro */}
      <AnimatePresence>
        {showEnvelope && (
          <LuxuryEnvelopeIntro
            template={selectedTemplate}
            foilFinish={foilFinish}
            recipientName={recipientName}
            senderName={senderName}
            t={t}
            largeText={largeText}
            onStartOpen={handleEnvelopeOpenStart}
            onComplete={() => setShowEnvelope(false)}
          />
        )}
      </AnimatePresence>

      {/* Multi-Platform Social Share Modal */}
      <ShareCardModal
        isOpen={shareModalOpen}
        shareUrl={activeShareUrl}
        isShortening={isShortening}
        isShortened={isShortened}
        recipientName={recipientName}
        senderName={senderName}
        copied={copied}
        t={t}
        onClose={() => setShareModalOpen(false)}
        onCopyLink={handleCopyLink}
      />

      {/* Main Content Layer */}
      <div className="relative z-20 flex min-h-screen flex-col">
        {/* Mobile-First Responsive Top Header */}
        <header className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 pt-14 pb-5 sm:flex-nowrap sm:gap-5 sm:px-8 sm:pt-16">
          <a
            href="#card-stage"
            className="font-display text-xl font-semibold tracking-wide text-amber-100 transition-colors hover:text-amber-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 sm:text-2xl"
          >
            {t.brand}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-300 lg:flex"
          >
            <a
              href="#card-stage"
              className="transition-colors hover:text-amber-100 hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
            >
              {t.navCard}
            </a>
            <a
              href="#customize"
              className="transition-colors hover:text-amber-100 hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
            >
              {t.navPersonalize}
            </a>
            <a
              href="#designs"
              className="transition-colors hover:text-amber-100 hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
            >
              {t.navDesigns}
            </a>
          </nav>

          {/* Compact Utility Cluster: Multi-Song Jukebox + Language + Aa+ Large Text */}
          <div className="flex flex-wrap items-center justify-end gap-2 sm:flex-nowrap">
            <MusicJukebox
              isPlaying={isPlaying}
              songId={songId}
              volume={volume}
              t={t}
              onTogglePlay={handleTogglePlay}
              onNextSong={handleNextSong}
              onSelectSong={handleSelectSong}
              onVolumeChange={handleVolumeChange}
            />

            <LanguageSelector
              language={language}
              onChange={handleLanguageChange}
            />

            <button
              type="button"
              onClick={() => setLargeText((prev) => !prev)}
              aria-pressed={largeText}
              aria-label={t.largeText}
              title={t.largeText}
              className={`inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                largeText
                  ? 'border-amber-300/75 bg-amber-300/20 text-amber-100'
                  : 'border-white/15 bg-[#091426]/85 text-slate-200 hover:border-amber-200/40 hover:text-amber-100'
              }`}
            >
              <span className="hidden xl:inline">{t.largeText}</span>
              <span className="xl:hidden">{t.largeTextShort}</span>
            </button>
          </div>
        </header>

        {/* Hero / Live Countdown Banner + Center Card & Live Customizer Stage */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-3 pb-20 sm:px-8 sm:pt-6">
          {/* Festive Live Christmas Countdown Banner */}
          <ChristmasCountdownBanner t={t} largeText={largeText} />

          {initial.openedFromSharedLink && !showEnvelope && (
            <div className="mb-6 text-center">
              <p className="font-display text-lg italic text-amber-200/90 sm:text-xl">
                {t.sharedArrivalNotice}{' '}
                <span className="font-semibold not-italic text-amber-100">
                  {initial.recipientName}
                </span>
              </p>
            </div>
          )}

          <div
            id="card-stage"
            ref={cardStageRef}
            className="grid scroll-mt-16 grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:items-center lg:gap-12"
          >
            {/* Dominant Focal Anchor: Center 3D Luxury Card + Interactive Stage Controls */}
            <div className="flex flex-col items-center lg:col-span-6">
              <GreetingCard3D
                template={selectedTemplate}
                foilFinish={foilFinish}
                recipientName={recipientName}
                senderName={senderName}
                message={message}
                couponText={couponText}
                photoDataUrl={photoDataUrl}
                photoFrameStyle={photoFrameStyle}
                photoCaption={photoCaption}
                largeText={largeText}
                t={t}
                stickers={stickers}
                activeStamp={activeStamp}
                onPlaceSticker={handlePlaceSticker}
                onMoveSticker={handleMoveSticker}
                onRemoveSticker={handleRemoveSticker}
              />

              {/* Interactive Stage Actions: Sticker Stamps, Magic Snow & Replay Envelope */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  aria-expanded={stickerDrawerOpen}
                  onClick={() => {
                    setStickerDrawerOpen((prev) => {
                      const next = !prev;
                      if (!next) setActiveStamp(null);
                      return next;
                    });
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                    stickerDrawerOpen
                      ? 'border-amber-300/75 bg-amber-300/20 text-amber-100'
                      : 'border-amber-200/25 bg-[#0a1629]/80 text-amber-100 hover:border-amber-300/60 hover:bg-amber-300/15'
                  }`}
                >
                  <Sticker className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>{t.stickerButton}</span>
                </button>

                <button
                  type="button"
                  onClick={triggerMagicSnowAndSleigh}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-200/25 bg-[#0a1629]/80 px-4 py-2 text-xs font-medium text-amber-100 transition-colors hover:border-amber-300/60 hover:bg-amber-300/15 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>{t.magicSnow}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowEnvelope(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#0a1629]/80 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-200/40 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                  <span>{t.replayEnvelope}</span>
                </button>
              </div>

              {/* Interactive Holiday Sticker Stamp Drawer */}
              <StickerStampDrawer
                isOpen={stickerDrawerOpen}
                activeStamp={activeStamp}
                placedCount={stickers.length}
                t={t}
                onClose={() => {
                  setStickerDrawerOpen(false);
                  setActiveStamp(null);
                }}
                onSelectStamp={setActiveStamp}
                onQuickPlace={handleQuickPlaceSticker}
                onClearAll={handleClearStickers}
              />

              <p className="mt-3 px-2 text-center text-xs text-slate-400">
                {t.cardTiltHint}
              </p>
            </div>

            {/* Floating Live Customization Panel (stacks cleanly below on mobile) */}
            <div className="lg:col-span-6">
              <CustomizationPanel
                recipientName={recipientName}
                senderName={senderName}
                message={message}
                couponText={couponText}
                photoDataUrl={photoDataUrl}
                photoFrameStyle={photoFrameStyle}
                photoCaption={photoCaption}
                foilFinish={foilFinish}
                selectedTemplate={selectedTemplate}
                language={language}
                largeText={largeText}
                t={t}
                shareUrl={activeShareUrl}
                isShortening={isShortening}
                copied={copied}
                onRecipientChange={setRecipientName}
                onSenderChange={setSenderName}
                onMessageChange={setMessage}
                onCouponChange={setCouponText}
                onPhotoChange={setPhotoDataUrl}
                onPhotoFrameStyleChange={setPhotoFrameStyle}
                onPhotoCaptionChange={setPhotoCaption}
                onFoilFinishChange={setFoilFinish}
                onShare={handleShare}
                onReset={handleReset}
              />
            </div>
          </div>

          {/* 6-Template Christmas Card Listings Gallery */}
          <TemplateGallery
            templates={CARD_TEMPLATES}
            selectedId={selectedCardId}
            recipientName={recipientName}
            largeText={largeText}
            t={t}
            onSelect={handleSelectTemplate}
          />
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="mx-auto w-full max-w-[1200px] border-t border-white/10 px-4 py-8 text-xs text-slate-400 sm:px-8">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="font-display text-sm text-amber-100/80">
              {t.footerTagline}
            </p>
            <div className="flex items-center gap-4">
              <a
                href="#card-stage"
                className="min-h-[44px] inline-flex items-center transition-colors hover:text-amber-200 whitespace-nowrap"
              >
                {t.backToCard}
              </a>
              <span aria-hidden="true" className="text-white/20">
                ·
              </span>
              <a
                href="#designs"
                className="min-h-[44px] inline-flex items-center transition-colors hover:text-amber-200 whitespace-nowrap"
              >
                {t.allDesigns}
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
