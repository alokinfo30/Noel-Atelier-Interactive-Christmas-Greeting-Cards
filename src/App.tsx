import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Bookmark, BookOpen, Home, Mail, Reply, Sparkles, Sticker } from 'lucide-react';
import {
  CARD_TEMPLATES,
  getTemplateById,
  type CardTemplate,
} from './data/cardTemplates';
import { getFestivalArtOverride } from './data/festivalArt';
import type { FontPairingId } from './data/fontPairings';
import type { MetallicFoilId } from './data/metallicFoils';
import {
  getOccasionById,
  type OccasionId,
  type OccasionSpec,
} from './data/occasions';
import { getLocalizedOccasionCopy } from './data/occasionTranslations';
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
import { LanguageSelector } from './components/LanguageSelector';
import { ChristmasCountdownBanner } from './components/ChristmasCountdownBanner';
import { StickerStampDrawer } from './components/StickerStampDrawer';
import { ShareCardModal } from './components/ShareCardModal';
import { OccasionSwitcher } from './components/OccasionSwitcher';
import { DraftsDrawer } from './components/DraftsDrawer';
import { HomePage } from './components/HomePage';
import {
  deleteDraftEntry,
  duplicateDraftEntry,
  loadDrafts,
  saveDraftEntry,
  type CardDraft,
} from './utils/draftsStorage';
import {
  CHRISTMAS_SONGS,
  ChristmasJukebox,
  getDefaultSongIdForOccasion,
} from './utils/christmasJukebox';
import { isSafeCustomMusicDataUrl, sanitizeText } from './utils/security';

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
  fontPairing: FontPairingId;
  occasionId: OccasionId;
  customDateIso: string;
  voiceNoteDataUrl: string | null;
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
      fontPairing: 'calligraphy',
      occasionId: 'christmas',
      customDateIso: '',
      voiceNoteDataUrl: null,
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
      fontPairing: 'calligraphy',
      occasionId: 'christmas',
      customDateIso: '',
      voiceNoteDataUrl: null,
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

  const parsedOccasionId: OccasionId = parsed.occasionId ?? 'christmas';
  const occasionDefaults = getOccasionById(parsedOccasionId);

  return {
    recipientName: parsed.recipientName ?? 'Priya',
    senderName: parsed.senderName ?? 'Rahul',
    message:
      parsed.message ??
      (parsedOccasionId === 'christmas' ? t.defaultWish : occasionDefaults.defaultWish),
    couponText:
      parsed.couponText ??
      (parsedOccasionId === 'christmas' ? t.defaultCoupon : occasionDefaults.defaultCoupon),
    cardId: parsedCardId,
    songId: parsedSongId,
    language,
    stickers: parsed.stickers ?? [],
    foilFinish: parsed.foilFinish ?? 'gold',
    fontPairing: parsed.fontPairing ?? 'calligraphy',
    occasionId: parsedOccasionId,
    customDateIso: parsed.customDateIso ?? '',
    voiceNoteDataUrl: parsed.voiceNoteDataUrl ?? null,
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
  const [voiceNoteDataUrl, setVoiceNoteDataUrl] = useState<string | null>(initial.voiceNoteDataUrl);
  const [foilFinish, setFoilFinish] = useState<MetallicFoilId>(initial.foilFinish);
  const [fontPairing, setFontPairing] = useState<FontPairingId>(initial.fontPairing);
  const [occasionId, setOccasionId] = useState<OccasionId>(initial.occasionId);
  const [useFestivalArt, setUseFestivalArt] = useState<boolean>(
    initial.occasionId !== 'christmas' && initial.cardId === 1
  );
  const [customDateIso, setCustomDateIso] = useState<string>(initial.customDateIso);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [draftsDrawerOpen, setDraftsDrawerOpen] = useState(false);
  const [drafts, setDrafts] = useState<CardDraft[]>(() => loadDrafts());
  const [selectedCardId, setSelectedCardId] = useState(initial.cardId);
  const [copied, setCopied] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [isShortening, setIsShortening] = useState(false);
  const [resolvedShareUrl, setResolvedShareUrl] = useState<string | null>(null);
  const [isShortened, setIsShortened] = useState(false);

  // Show editorial homepage on direct visits; jump straight to wax-seal envelope for shared links
  const [viewMode, setViewMode] = useState<'home' | 'studio'>(
    initial.openedFromSharedLink ? 'studio' : 'home'
  );
  const [showEnvelope, setShowEnvelope] = useState(initial.openedFromSharedLink);

  // Senior-friendly Aa+ Large Text accessibility mode
  const [largeText, setLargeText] = useState(false);

  // Multi-song Jukebox & custom embedded card music state
  const [songId, setSongId] = useState(initial.songId);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [customMusicDataUrl, setCustomMusicDataUrl] = useState<string | null>(null);
  const [customMusicTitle, setCustomMusicTitle] = useState<string | null>(null);
  const [customMusicError, setCustomMusicError] = useState<string | null>(null);

  // Two-step Save Card -> Share Card state
  const [savedSignature, setSavedSignature] = useState<string | null>(null);
  const [isSavingCard, setIsSavingCard] = useState(false);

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
  const customMusicInputRef = useRef<HTMLInputElement | null>(null);

  const t = TRANSLATIONS[language];
  const langMeta = getLanguageMeta(language);
  const activeOccasion = useMemo(() => getOccasionById(occasionId), [occasionId]);
  const localizedOccasion = useMemo(
    () =>
      getLocalizedOccasionCopy(occasionId, language, {
        shortLabel: activeOccasion.shortLabel,
        headline: activeOccasion.headline,
        kicker: activeOccasion.kicker,
        defaultWish: activeOccasion.defaultWish,
        defaultCoupon: activeOccasion.defaultCoupon,
        countdownTitle: activeOccasion.countdownTitle,
      }),
    [occasionId, language, activeOccasion]
  );
  const baseTemplate = useMemo(
    () => getTemplateById(selectedCardId),
    [selectedCardId]
  );
  const effectiveTemplate: CardTemplate = useMemo(() => {
    if (!useFestivalArt) return baseTemplate;
    const override = getFestivalArtOverride(occasionId);
    if (!override) return baseTemplate;
    return {
      ...baseTemplate,
      name: override.label,
      imageSrc: override.imageSrc,
      scrimClass: override.scrimClass,
      imageFramingClass: override.framingClass,
      isLightSurface: false,
      messageTextClass: 'text-slate-100',
    };
  }, [baseTemplate, useFestivalArt, occasionId]);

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
        defaultMessage: occasionId === 'christmas' ? t.defaultWish : activeOccasion.defaultWish,
        couponText,
        defaultCoupon: occasionId === 'christmas' ? t.defaultCoupon : activeOccasion.defaultCoupon,
        stickers,
        foilFinish,
        occasionId,
        customDateIso,
        fontPairing,
        voiceNoteDataUrl,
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
      occasionId,
      activeOccasion.defaultWish,
      activeOccasion.defaultCoupon,
      customDateIso,
      fontPairing,
      voiceNoteDataUrl,
    ]
  );

  // Reset cached shortened link whenever the card content changes
  useEffect(() => {
    setResolvedShareUrl(null);
    setIsShortened(false);
  }, [compactShareUrl]);

  const cardSaveSignature = useMemo(
    () =>
      JSON.stringify({
        url: compactShareUrl,
        photoLen: photoDataUrl?.length ?? 0,
        photoFrameStyle,
        photoCaption,
        customMusicTitle: customMusicTitle ?? '',
        customMusicLen: customMusicDataUrl?.length ?? 0,
      }),
    [compactShareUrl, photoDataUrl, photoFrameStyle, photoCaption, customMusicTitle, customMusicDataUrl]
  );
  const isCurrentCardSaved = savedSignature !== null && savedSignature === cardSaveSignature;

  const activeShareUrl = resolvedShareUrl ?? compactShareUrl;

  const handleLanguageChange = useCallback(
    (nextLang: LanguageCode) => {
      const prevT = TRANSLATIONS[language];
      const nextT = TRANSLATIONS[nextLang];
      if (occasionId === 'christmas') {
        if (
          message.trim() === prevT.defaultWish.trim() ||
          prevT.presetTexts.some((p) => p.trim() === message.trim())
        ) {
          setMessage(nextT.defaultWish);
        }
        if (couponText.trim() === prevT.defaultCoupon.trim()) {
          setCouponText(nextT.defaultCoupon);
        }
      } else {
        const prevLoc = getLocalizedOccasionCopy(occasionId, language, activeOccasion);
        const nextLoc = getLocalizedOccasionCopy(occasionId, nextLang, activeOccasion);
        if (
          message.trim() === prevLoc.defaultWish.trim() ||
          message.trim() === activeOccasion.defaultWish.trim()
        ) {
          setMessage(nextLoc.defaultWish);
        }
        if (
          couponText.trim() === prevLoc.defaultCoupon.trim() ||
          couponText.trim() === activeOccasion.defaultCoupon.trim()
        ) {
          setCouponText(nextLoc.defaultCoupon);
        }
      }
      setLanguage(nextLang);
      setCopied(false);
    },
    [language, message, couponText, occasionId, activeOccasion]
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
      setCustomMusicDataUrl(null);
      setCustomMusicTitle(null);
      setCustomMusicError(null);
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

  const handleTriggerUploadMusic = useCallback(() => {
    setCustomMusicError(null);
    customMusicInputRef.current?.click();
  }, []);

  const handleClearCustomMusic = useCallback(() => {
    setCustomMusicDataUrl(null);
    setCustomMusicTitle(null);
    setCustomMusicError(null);
    jukeboxRef.current?.setCustomTrack(null);
    jukeboxRef.current?.setSong(songId);
  }, [songId]);

  const handleCustomMusicFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      if (file.size > 5 * 1024 * 1024) {
        setCustomMusicError('Audio file is too large. Please choose a file under 5 MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!isSafeCustomMusicDataUrl(result)) {
          setCustomMusicError('Unsupported audio format. Use MP3, WAV, OGG, M4A, or WebM.');
          return;
        }
        const cleanTitle = sanitizeText(file.name.replace(/\.[^/.]+$/, ''), 48) || 'Custom Song';
        setCustomMusicError(null);
        setCustomMusicDataUrl(result);
        setCustomMusicTitle(cleanTitle);

        const player = jukeboxRef.current;
        if (player) {
          player.setCustomTrack(result);
          player.setVolume(volume);
          void player.start().then((started) => {
            setIsPlaying(started);
          });
        }
      };
      reader.onerror = () => {
        setCustomMusicError('Could not read that audio file. Please try another.');
      };
      reader.readAsDataURL(file);
    },
    [volume]
  );

  const handleEnvelopeOpenStart = useCallback((reducedMotion: boolean) => {
    jukeboxRef.current?.playEnvelopeOpenChime(reducedMotion);
  }, []);

  const handleToggleBook = useCallback(() => {
    setIsBookOpen((prev) => {
      const next = !prev;
      void jukeboxRef.current?.playBookFoldRustle(next);
      return next;
    });
  }, []);

  const handleScratchTick = useCallback((intensity: number) => {
    jukeboxRef.current?.playScratchTick(intensity);
  }, []);

  const handleScratchReveal = useCallback(() => {
    void jukeboxRef.current?.playScratchRevealChime();
  }, []);

  const handleSelectOccasion = useCallback(
    (nextOccasion: OccasionSpec) => {
      const nextLoc = getLocalizedOccasionCopy(nextOccasion.id, language, nextOccasion);
      setOccasionId(nextOccasion.id);
      setUseFestivalArt(Boolean(getFestivalArtOverride(nextOccasion.id)));
      setMessage(
        nextOccasion.id === 'christmas'
          ? TRANSLATIONS[language].defaultWish
          : nextLoc.defaultWish
      );
      setCouponText(
        nextOccasion.id === 'christmas'
          ? TRANSLATIONS[language].defaultCoupon
          : nextLoc.defaultCoupon
      );

      // Automatically pair a festival-matched music box melody (unless user loaded a custom song)
      if (!customMusicDataUrl) {
        const nextSongId = getDefaultSongIdForOccasion(nextOccasion.id);
        setSongId(nextSongId);
        jukeboxRef.current?.setSong(nextSongId);
      }

      setIsBookOpen(false);
      setSnowBurstSignal((prev) => prev + 1);
      setCopied(false);
    },
    [language, customMusicDataUrl]
  );

  const handleSendReplyCard = useCallback(() => {
    const oldRecipient = recipientName.trim() || t.defaultRecipient;
    const oldSender = senderName.trim() || 'Dear Friend';
    setRecipientName(oldSender);
    setSenderName(oldRecipient);
    setMessage(
      `Thank you so much for your thoughtful ${localizedOccasion.shortLabel} card, ${oldSender}! It truly brightened my day—wishing you warmth, joy, and bright moments ahead.`
    );
    setCouponText('1 coffee or sweet catch-up on me soon!');
    setIsBookOpen(false);
    setSnowBurstSignal((prev) => prev + 1);
    setCopied(false);
    document.getElementById('customize')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [recipientName, senderName, t.defaultRecipient, localizedOccasion.shortLabel]);

  const handleSaveCurrentDraft = useCallback(
    async (customTitle?: string) => {
      const result = await saveDraftEntry({
        title: customTitle,
        occasionId,
        customDateIso,
        recipientName,
        senderName,
        message,
        couponText,
        cardId: selectedCardId,
        songId,
        language,
        foilFinish,
        stickers,
        photoDataUrl,
        photoFrameStyle,
        photoCaption,
        voiceNoteDataUrl,
      });
      setDrafts(result.drafts);
    },
    [
      occasionId,
      customDateIso,
      recipientName,
      senderName,
      message,
      couponText,
      selectedCardId,
      songId,
      language,
      foilFinish,
      stickers,
      photoDataUrl,
      photoFrameStyle,
      photoCaption,
      voiceNoteDataUrl,
    ]
  );

  const handleSaveCard = useCallback(async () => {
    setIsSavingCard(true);
    try {
      await handleSaveCurrentDraft();
      setSavedSignature(cardSaveSignature);
    } finally {
      setIsSavingCard(false);
    }
  }, [handleSaveCurrentDraft, cardSaveSignature]);

  const handleLoadDraft = useCallback((draft: CardDraft) => {
    setOccasionId(draft.occasionId);
    setCustomDateIso(draft.customDateIso ?? '');
    setRecipientName(draft.recipientName);
    setSenderName(draft.senderName);
    setMessage(draft.message);
    setCouponText(draft.couponText);
    setSelectedCardId(draft.cardId);
    setSongId(draft.songId);
    setLanguage(draft.language);
    setFoilFinish(draft.foilFinish ?? 'gold');
    setStickers(draft.stickers ?? []);
    setPhotoDataUrl(draft.photoDataUrl ?? null);
    setPhotoFrameStyle(draft.photoFrameStyle ?? 'polaroid');
    setPhotoCaption(draft.photoCaption ?? '');
    setVoiceNoteDataUrl(draft.voiceNoteDataUrl ?? null);
    setIsBookOpen(false);
    setCopied(false);
  }, []);

  const handleDuplicateDraft = useCallback((id: string) => {
    setDrafts(duplicateDraftEntry(id));
  }, []);

  const handleDeleteDraft = useCallback((id: string) => {
    setDrafts(deleteDraftEntry(id));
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
      void jukeboxRef.current?.playStickerDrop(stickers.length + 1);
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
    [stickers.length]
  );

  const handleStickerPickup = useCallback(() => {
    void jukeboxRef.current?.playStickerPickup();
  }, []);

  const handleStickerDrop = useCallback(() => {
    void jukeboxRef.current?.playStickerDrop(stickers.length);
  }, [stickers.length]);

  const handleVoicePlaybackChange = useCallback((playing: boolean) => {
    jukeboxRef.current?.setDucked(playing);
  }, []);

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
    void jukeboxRef.current?.playStickerRemove();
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
    setVoiceNoteDataUrl(null);
    setFoilFinish('gold');
    setFontPairing('calligraphy');
    setOccasionId('christmas');
    setUseFestivalArt(false);
    setCustomDateIso('');
    setIsBookOpen(false);
    setStickers([]);
    setActiveStamp(null);
    setSelectedCardId(1);
    setSongId(1);
    setCustomMusicDataUrl(null);
    setCustomMusicTitle(null);
    setCustomMusicError(null);
    setSavedSignature(null);
    jukeboxRef.current?.setCustomTrack(null);
    jukeboxRef.current?.setSong(1);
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
    setUseFestivalArt(false);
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

  if (viewMode === 'home') {
    return (
      <HomePage
        language={language}
        onLanguageChange={handleLanguageChange}
        onEnterStudio={(occ) => {
          if (occ) handleSelectOccasion(occ);
          setViewMode('studio');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onPreviewEnvelope={() => {
          setViewMode('studio');
          setShowEnvelope(true);
        }}
      />
    );
  }

  return (
    <div
      dir={langMeta.dir}
      onDoubleClick={handleSkyDoubleClick}
      className="relative min-h-screen overflow-x-hidden text-slate-100"
      style={{
        background: activeOccasion.skyGradient,
      }}
    >
      {/* Hidden shared audio file input for embedding custom songs into the card */}
      <input
        ref={customMusicInputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/ogg,audio/mp4,audio/x-m4a,audio/webm,audio/aac,audio/*"
        onChange={handleCustomMusicFileChange}
        className="hidden"
      />

      {/* Top Festive Twinkling Fairy Lights */}
      <TwinklingFairyLights />

      {/* Occasion-Matched Ambient Particles (Snow / Confetti / Lanterns / Stars / Petals / Hearts) */}
      <SnowfallCanvas
        burstSignal={snowBurstSignal}
        particleStyle={activeOccasion.particleStyle}
      />

      {/* Animated Santa Sleigh & Reindeer Flight Overlay (shown on Christmas) */}
      {occasionId === 'christmas' && (
        <SantaSleighOverlay
          flightKey={sleighFlightKey}
          isFlying={isSleighFlying}
        />
      )}

      {/* 3D Luxury Velvet Envelope Intro */}
      <AnimatePresence>
        {showEnvelope && (
          <LuxuryEnvelopeIntro
            template={effectiveTemplate}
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

      {/* Offline Browser Saved Drafts Drawer */}
      <DraftsDrawer
        isOpen={draftsDrawerOpen}
        drafts={drafts}
        currentRecipientName={recipientName}
        onClose={() => setDraftsDrawerOpen(false)}
        onSaveCurrent={handleSaveCurrentDraft}
        onLoadDraft={handleLoadDraft}
        onDuplicateDraft={handleDuplicateDraft}
        onDeleteDraft={handleDeleteDraft}
      />

      {/* Multi-Platform Social Share + QR + Download & Print Modal */}
      <ShareCardModal
        isOpen={shareModalOpen}
        shareUrl={activeShareUrl}
        isShortening={isShortening}
        isShortened={isShortened}
        recipientName={recipientName}
        senderName={senderName}
        copied={copied}
        exportOptions={{
          template: effectiveTemplate,
          foilFinish,
          occasion: activeOccasion,
          headline: occasionId === 'christmas' ? t.merryChristmas : localizedOccasion.headline,
          kicker: occasionId === 'christmas' ? t.seasonsGreetings : localizedOccasion.kicker,
          recipientName,
          senderName,
          message,
          couponText,
          photoDataUrl,
          photoFrameStyle,
          photoCaption,
          stickers,
          shareUrl: activeShareUrl,
        }}
        t={t}
        onClose={() => setShareModalOpen(false)}
        onCopyLink={handleCopyLink}
      />

      {/* Main Content Layer */}
      <div className="relative z-20 flex min-h-screen flex-col">
        {/* Mobile-First Responsive Top Header */}
        <header className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 pt-14 pb-5 sm:flex-nowrap sm:gap-5 sm:px-8 sm:pt-16">
          <button
            type="button"
            onClick={() => {
              setViewMode('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xl font-semibold tracking-wide text-amber-100 transition-colors hover:text-amber-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 sm:text-2xl"
          >
            Atelier Greetings
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-300 lg:flex"
          >
            <button
              type="button"
              onClick={() => {
                setViewMode('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-amber-100 hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
            >
              <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Home</span>
            </button>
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

          {/* Compact Utility Cluster: Language + Drafts + Aa+ Large Text */}
          <div className="flex flex-wrap items-center justify-end gap-2 sm:flex-nowrap">
            <LanguageSelector
              language={language}
              onChange={handleLanguageChange}
            />

            <button
              type="button"
              onClick={() => setDraftsDrawerOpen(true)}
              aria-label="Open saved drafts"
              title="Saved drafts"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-amber-200/20 bg-[#091426]/85 px-3 py-2 text-xs font-semibold text-amber-100 transition-colors hover:border-amber-300/55 hover:bg-amber-300/12 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
            >
              <Bookmark className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Drafts</span>
              {drafts.length > 0 && (
                <span className="text-[11px] tabular-nums text-amber-200/85">
                  ({drafts.length})
                </span>
              )}
            </button>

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

        {/* Hero / Occasion Switcher + Live Countdown Banner + Center Card & Live Customizer Stage */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-3 pb-20 sm:px-8 sm:pt-6">
          {/* Year-Round Festival & Milestone Occasion Switcher */}
          <OccasionSwitcher
            selectedId={occasionId}
            customDateIso={customDateIso}
            language={language}
            onSelect={handleSelectOccasion}
            onCustomDateChange={setCustomDateIso}
          />

          {/* Festive Live Flip-Clock Countdown Banner */}
          <ChristmasCountdownBanner
            occasion={activeOccasion}
            customDateIso={customDateIso}
            localizedTitle={localizedOccasion.countdownTitle}
            localizedShortLabel={localizedOccasion.shortLabel}
            t={t}
            largeText={largeText}
          />

          {initial.openedFromSharedLink && !showEnvelope && (
            <div className="mb-6 flex flex-col items-center justify-center gap-2.5 text-center sm:flex-row sm:gap-4">
              <p className="font-display text-lg italic text-amber-200/90 sm:text-xl">
                {t.sharedArrivalNotice}{' '}
                <span className="font-semibold not-italic text-amber-100">
                  {initial.recipientName}
                </span>
              </p>
              <button
                type="button"
                onClick={handleSendReplyCard}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-amber-300/50 bg-amber-300/18 px-4 py-1.5 text-xs font-semibold text-amber-50 shadow-sm transition-colors hover:bg-amber-300/28 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                <Reply className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Send Thank-You Card Back</span>
              </button>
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
                template={effectiveTemplate}
                foilFinish={foilFinish}
                fontPairing={fontPairing}
                occasion={activeOccasion}
                localizedOccasion={localizedOccasion}
                isBookOpen={isBookOpen}
                recipientName={recipientName}
                senderName={senderName}
                message={message}
                couponText={couponText}
                photoDataUrl={photoDataUrl}
                photoFrameStyle={photoFrameStyle}
                photoCaption={photoCaption}
                voiceNoteDataUrl={voiceNoteDataUrl}
                largeText={largeText}
                t={t}
                stickers={stickers}
                activeStamp={activeStamp}
                onToggleBook={handleToggleBook}
                onScratchTick={handleScratchTick}
                onScratchReveal={handleScratchReveal}
                onPlaceSticker={handlePlaceSticker}
                onMoveSticker={handleMoveSticker}
                onRemoveSticker={handleRemoveSticker}
                onStickerPickup={handleStickerPickup}
                onStickerDrop={handleStickerDrop}
                onVoicePlaybackChange={handleVoicePlaybackChange}
                isMusicPlaying={isPlaying}
                songId={songId}
                musicVolume={volume}
                customMusicTitle={customMusicTitle}
                onToggleMusic={handleTogglePlay}
                onNextSong={handleNextSong}
                onSelectSong={handleSelectSong}
                onMusicVolumeChange={handleVolumeChange}
                onUploadMusic={handleTriggerUploadMusic}
                onClearCustomMusic={handleClearCustomMusic}
              />

              {/* Interactive Stage Actions: Open Inside, Sticker Stamps, Magic Burst & Replay Envelope */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  aria-pressed={isBookOpen}
                  onClick={handleToggleBook}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap ${
                    isBookOpen
                      ? 'border-amber-300/80 bg-amber-300/22 text-amber-50'
                      : 'border-amber-200/35 bg-[#0e1d36]/88 text-amber-100 hover:border-amber-300/70 hover:bg-amber-300/18'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>{isBookOpen ? 'Close Inside' : 'Open Inside'}</span>
                </button>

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
                  <span>{occasionId === 'christmas' ? t.magicSnow : 'Magic Burst'}</span>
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

              {/* Interactive Holiday & Festival Sticker Stamp Drawer */}
              <StickerStampDrawer
                isOpen={stickerDrawerOpen}
                occasion={activeOccasion}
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
                voiceNoteDataUrl={voiceNoteDataUrl}
                foilFinish={foilFinish}
                fontPairing={fontPairing}
                occasion={activeOccasion}
                selectedTemplate={effectiveTemplate}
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
                onVoiceNoteChange={(url) => {
                  setVoiceNoteDataUrl(url);
                  setCopied(false);
                }}
                onVoicePlaybackChange={handleVoicePlaybackChange}
                onFoilFinishChange={setFoilFinish}
                onFontPairingChange={setFontPairing}
                onShare={handleShare}
                onSaveCard={() => void handleSaveCard()}
                isCurrentCardSaved={isCurrentCardSaved}
                isSavingCard={isSavingCard}
                songId={songId}
                isMusicPlaying={isPlaying}
                customMusicTitle={customMusicTitle}
                customMusicError={customMusicError}
                onSelectSong={handleSelectSong}
                onToggleMusic={handleTogglePlay}
                onUploadMusic={handleTriggerUploadMusic}
                onClearCustomMusic={handleClearCustomMusic}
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
