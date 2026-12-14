export type LanguageCode =
  | 'en'
  | 'hi'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'ar'
  | 'zh'
  | 'ja'
  | 'ru';

export type RelationshipKey =
  | 'parents'
  | 'bestFriend'
  | 'partner'
  | 'colleague'
  | 'kids';

export type WishStyleKey = 'heartfelt' | 'funny' | 'hinglish' | 'formal';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr' },
];

export interface TranslationBundle {
  brand: string;
  navCard: string;
  navPersonalize: string;
  navDesigns: string;
  largeText: string;
  largeTextShort: string;
  magicSnow: string;
  replayEnvelope: string;
  // Envelope
  envelopeKicker: string;
  envelopeFor: string;
  envelopeFrom: string;
  tapToOpen: string;
  skipEnvelope: string;
  openingEnvelope: string;
  // Card face
  seasonsGreetings: string;
  merryChristmas: string;
  withWarmestWishes: string;
  fromPrefix: string;
  defaultRecipient: string;
  defaultSender: string;
  cardTiltHint: string;
  sharedArrivalNotice: string;
  // Scratch reveal
  scratchTitle: string;
  scratchPrompt: string;
  scratchRevealBtn: string;
  scratchRefoil: string;
  scratchRevealedBadge: string;
  defaultCoupon: string;
  // Customizer
  personalizeHeading: string;
  livePreview: string;
  reset: string;
  recipientLabel: string;
  recipientPlaceholder: string;
  senderLabel: string;
  senderPlaceholder: string;
  wishMessageLabel: string;
  wishPlaceholder: string;
  aiHelperTitle: string;
  relationshipLabel: string;
  styleLabel: string;
  generateWish: string;
  generatingWish: string;
  relationships: Record<RelationshipKey, string>;
  styles: Record<WishStyleKey, string>;
  couponLabel: string;
  couponPlaceholder: string;
  photoLabel: string;
  uploadPhoto: string;
  changePhoto: string;
  removePhoto: string;
  photoHint: string;
  shareCard: string;
  linkCopied: string;
  shareHint: string;
  copiedPrefix: string;
  // Gallery
  curatedEditions: string;
  chooseDesignHeading: string;
  chooseDesignSubtitle: string;
  selectedLabel: string;
  // Music
  playMusic: string;
  pauseMusic: string;
  nextTrack: string;
  volumeLabel: string;
  songs: [string, string, string, string];
  // Footer
  footerTagline: string;
  backToCard: string;
  allDesigns: string;
  // Default localized wishes
  defaultWish: string;
  presetLabels: [string, string, string, string];
  presetTexts: [string, string, string, string];
}

const EN: TranslationBundle = {
  brand: 'Noel Atelier',
  navCard: 'Greeting Card',
  navPersonalize: 'Personalize',
  navDesigns: 'Card Designs',
  largeText: 'Aa+ Large Text',
  largeTextShort: 'Aa+',
  magicSnow: 'Magic Snow',
  replayEnvelope: 'Replay Envelope',
  envelopeKicker: 'A Festive Delivery Awaits',
  envelopeFor: 'Especially for',
  envelopeFrom: 'Sent with warmth by',
  tapToOpen: 'Tap to Open',
  skipEnvelope: 'Skip intro',
  openingEnvelope: 'Unsealing your card...',
  seasonsGreetings: "Season's Greetings",
  merryChristmas: 'Merry Christmas',
  withWarmestWishes: 'With Warmest Wishes',
  fromPrefix: 'From',
  defaultRecipient: 'Dear Friend',
  defaultSender: 'Warmly, Your Name',
  cardTiltHint: 'Tilt card or double-tap sky for Santa magic',
  sharedArrivalNotice: 'A personalized Christmas greeting awaits',
  scratchTitle: 'Surprise Blessing',
  scratchPrompt: 'Scratch foil to reveal',
  scratchRevealBtn: 'Reveal',
  scratchRefoil: 'Re-seal',
  scratchRevealedBadge: 'Unlocked Blessing',
  defaultCoupon: 'Good for 1 Hot Chocolate Treat & Cozy Evening!',
  personalizeHeading: 'Personalize Your Card',
  livePreview: 'Live preview',
  reset: 'Reset',
  recipientLabel: 'Recipient Name',
  recipientPlaceholder: 'e.g., Rahul, Priya',
  senderLabel: 'From (Your Name)',
  senderPlaceholder: 'e.g., Aarav & Family',
  wishMessageLabel: 'Christmas Wish Message',
  wishPlaceholder: 'Write your heartfelt Christmas wish...',
  aiHelperTitle: 'Auto-Write Wish',
  relationshipLabel: 'Relationship',
  styleLabel: 'Style',
  generateWish: 'Generate Wish',
  generatingWish: 'Crafting wish...',
  relationships: {
    parents: 'Parents',
    bestFriend: 'Best Friend',
    partner: 'Partner',
    colleague: 'Boss / Colleague',
    kids: 'Kids',
  },
  styles: {
    heartfelt: 'Heartfelt',
    funny: 'Funny',
    hinglish: 'Hindi / Hinglish',
    formal: 'Formal',
  },
  couponLabel: 'Scratch-Off Gift Coupon / Hidden Blessing',
  couponPlaceholder: 'e.g., Good for 1 Hot Chocolate Treat!',
  photoLabel: 'Polaroid Photo (Local Only)',
  uploadPhoto: 'Add Photo',
  changePhoto: 'Change Photo',
  removePhoto: 'Remove',
  photoHint: 'Stays 100% on your device inside a festive Polaroid frame.',
  shareCard: 'Share Card',
  linkCopied: 'Link Copied — Ready to Share',
  shareHint: 'Copies a custom link with recipient, song, coupon, and language.',
  copiedPrefix: 'Copied:',
  curatedEditions: 'Curated Holiday Editions',
  chooseDesignHeading: 'Choose a Card Design',
  chooseDesignSubtitle:
    'Select any edition to transform your card artwork, envelope, and animation while preserving your names and wish.',
  selectedLabel: 'Selected',
  playMusic: 'Play festive music',
  pauseMusic: 'Pause festive music',
  nextTrack: 'Next song',
  volumeLabel: 'Music volume',
  songs: [
    'Jingle Bells',
    'We Wish You a Merry Christmas',
    'Silent Night',
    'Deck the Halls',
  ],
  footerTagline: 'Noel Atelier · Seasonal Greeting Editions',
  backToCard: 'Back to Card',
  allDesigns: 'All 6 Designs',
  defaultWish:
    'May your home glow with warmth, laughter, and the quiet magic of the season. Wishing you peace and wonder this Christmas and throughout the New Year.',
  presetLabels: ['Warm & Classic', 'For Family', 'For Friends', 'Poetic Winter'],
  presetTexts: [
    'May your home glow with warmth, laughter, and the quiet magic of the season. Wishing you peace and wonder this Christmas and throughout the New Year.',
    'Grateful beyond words for every cherished memory we share. May this Christmas wrap you in comfort, joy, and bright moments together.',
    'Sending starlight, cozy evenings, and endless cheer across the miles. Here is to another unforgettable year of friendship and adventure.',
    'Beneath the hushed glow of winter snow and evergreen boughs, may every wish in your heart find its brightest light this holiday season.',
  ],
};

const HI: TranslationBundle = {
  ...EN,
  navCard: 'ग्रीटिंग कार्ड',
  navPersonalize: 'सजाएँ',
  navDesigns: 'कार्ड डिज़ाइन',
  largeText: 'Aa+ बड़ा टेक्स्ट',
  largeTextShort: 'Aa+',
  magicSnow: 'जादुई बर्फ़',
  replayEnvelope: 'लिफ़ाफ़ा देखें',
  envelopeKicker: 'आपके लिए एक ख़ास क्रिसमस पैगाम',
  envelopeFor: 'ख़ास तौर पर',
  envelopeFrom: 'प्यार के साथ भेजा है',
  tapToOpen: 'खोलने के लिए टैप करें',
  skipEnvelope: 'सीधे कार्ड देखें',
  openingEnvelope: 'आपका कार्ड खुल रहा है...',
  seasonsGreetings: 'त्योहार की शुभकामनाएँ',
  merryChristmas: 'मेरी क्रिसमस',
  withWarmestWishes: 'ढेर सारे प्यार के साथ',
  fromPrefix: 'आपका',
  defaultRecipient: 'प्रिय मित्र',
  defaultSender: 'स्नेह सहित, आपका नाम',
  cardTiltHint: 'कार्ड झुकाएँ या सांता के लिए आसमान पर डबल-टैप करें',
  sharedArrivalNotice: 'आपके लिए एक ख़ास क्रिसमस कार्ड आया है',
  scratchTitle: 'सरप्राइज़ आशीर्वाद',
  scratchPrompt: 'देखने के लिए खुरचें',
  scratchRevealBtn: 'दिखाएँ',
  scratchRefoil: 'फिर ढकें',
  scratchRevealedBadge: 'ख़ास तोहफ़ा खुला',
  defaultCoupon: '1 गरमा-गरम हॉट चॉकलेट ट्रीट मेरी तरफ़ से!',
  personalizeHeading: 'अपना कार्ड सजाएँ',
  livePreview: 'लाइव झलक',
  reset: 'रीसेट',
  recipientLabel: 'प्राप्तकर्ता का नाम',
  recipientPlaceholder: 'जैसे: राहुल, प्रिया',
  senderLabel: 'भेजने वाले का नाम',
  senderPlaceholder: 'जैसे: आरव और परिवार',
  wishMessageLabel: 'क्रिसमस शुभकामना संदेश',
  wishPlaceholder: 'अपनी प्यारी क्रिसमस शुभकामना लिखें...',
  aiHelperTitle: 'AI से शुभकामना लिखवाएँ',
  relationshipLabel: 'रिश्ता',
  styleLabel: 'अंदाज़',
  generateWish: 'शुभकामना बनाएँ',
  generatingWish: 'लिखा जा रहा है...',
  relationships: {
    parents: 'माता-पिता',
    bestFriend: 'पक्का दोस्त',
    partner: 'जीवनसाथी / पार्टनर',
    colleague: 'बॉस / सहकर्मी',
    kids: 'बच्चे',
  },
  styles: {
    heartfelt: 'दिल से',
    funny: 'मज़ेदार',
    hinglish: 'हिंदी / हिंग्लिश',
    formal: 'औपचारिक',
  },
  couponLabel: 'स्क्रैच-ऑफ़ गिफ्ट कूपन / छुपा आशीर्वाद',
  couponPlaceholder: 'जैसे: 1 गरमा-गरम हॉट चॉकलेट ट्रीट!',
  photoLabel: 'पोलरॉइड फ़ोटो (केवल आपके डिवाइस में)',
  uploadPhoto: 'फ़ोटो जोड़ें',
  changePhoto: 'फ़ोटो बदलें',
  removePhoto: 'हटाएँ',
  photoHint: 'आपकी फ़ोटो सुरक्षित रूप से केवल आपके डिवाइस में रहती है।',
  shareCard: 'कार्ड शेयर करें',
  linkCopied: 'लिंक कॉपी हो गया — भेजने के लिए तैयार',
  shareHint: 'नाम, गाना, कूपन और भाषा के साथ लिंक कॉपी होता है।',
  copiedPrefix: 'कॉपी किया:',
  curatedEditions: 'चुनिंदा हॉलिडे संस्करण',
  chooseDesignHeading: 'कार्ड डिज़ाइन चुनें',
  chooseDesignSubtitle:
    'कोई भी डिज़ाइन चुनें और अपने नाम व संदेश को बनाए रखते हुए पूरा रूप बदलें।',
  selectedLabel: 'चयनित',
  songs: [
    'जिंगल बेल्स',
    'वी विश यू अ मेरी क्रिसमस',
    'साइलेंट नाइट',
    'डेक द हॉल्स',
  ],
  footerTagline: 'Noel Atelier · क्रिसमस शुभकामना संस्करण',
  backToCard: 'कार्ड पर वापस',
  allDesigns: 'सभी 6 डिज़ाइन',
  defaultWish:
    'आपका घर खुशियों, हँसी और क्रिसमस की सुनहरी रोशनी से जगमगाए। आपको और आपके परिवार को क्रिसमस और नववर्ष की हार्दिक शुभकामनाएँ!',
  presetLabels: ['पारंपरिक', 'परिवार के लिए', 'दोस्तों के लिए', 'काव्यात्मक'],
  presetTexts: [
    'आपका घर खुशियों, हँसी और क्रिसमस की सुनहरी रोशनी से जगमगाए। आपको और आपके परिवार को क्रिसमस और नववर्ष की हार्दिक शुभकामनाएँ!',
    'साथ बिताए हर अनमोल पल के लिए दिल से आभार। यह क्रिसमस आपके जीवन में सुख, शांति और ढेर सारी खुशियाँ लेकर आए।',
    'सर्दियों की मीठी शामें, तारों की चमक और अनगिनत खुशियाँ—हमारी दोस्ती यूँ ही हमेशा चमकती रहे। मेरी क्रिसमस!',
    'बर्फ़ीली हवाओं और झिलमिलाते सितारों के बीच, आपके दिल की हर दुआ इस क्रिसमस पूरी हो।',
  ],
};

const ES: TranslationBundle = {
  ...EN,
  navCard: 'Tarjeta',
  navPersonalize: 'Personalizar',
  navDesigns: 'Diseños',
  largeText: 'Aa+ Texto Grande',
  magicSnow: 'Nieve Mágica',
  replayEnvelope: 'Ver Sobre',
  envelopeKicker: 'Una Entrega Festiva te Espera',
  envelopeFor: 'Especialmente para',
  envelopeFrom: 'Con cariño de',
  tapToOpen: 'Toca para Abrir',
  skipEnvelope: 'Saltar intro',
  openingEnvelope: 'Abriendo tu tarjeta...',
  seasonsGreetings: 'Felices Fiestas',
  merryChristmas: 'Feliz Navidad',
  withWarmestWishes: 'Con los Mejores Deseos',
  fromPrefix: 'De',
  defaultRecipient: 'Querido Amigo',
  defaultSender: 'Con cariño, Tu Nombre',
  cardTiltHint: 'Inclina la tarjeta o toca dos veces el cielo para magia navideña',
  sharedArrivalNotice: 'Una tarjeta de Navidad personalizada espera por',
  scratchTitle: 'Bendición Sorpresa',
  scratchPrompt: 'Raspa para revelar',
  scratchRevealBtn: 'Revelar',
  scratchRefoil: 'Cubrir',
  scratchRevealedBadge: 'Sorpresa Revelada',
  defaultCoupon: '¡Vale por 1 Chocolate Caliente y una tarde acogedora!',
  personalizeHeading: 'Personaliza tu Tarjeta',
  livePreview: 'Vista en vivo',
  reset: 'Restablecer',
  recipientLabel: 'Nombre del Destinatario',
  recipientPlaceholder: 'ej., Sofía, Mateo',
  senderLabel: 'De (Tu Nombre)',
  senderPlaceholder: 'ej., Elena y Familia',
  wishMessageLabel: 'Mensaje Navideño',
  wishPlaceholder: 'Escribe tu mensaje de Navidad...',
  aiHelperTitle: 'Auto-Escribir Deseo',
  relationshipLabel: 'Relación',
  styleLabel: 'Estilo',
  generateWish: 'Generar Deseo',
  generatingWish: 'Escribiendo...',
  relationships: {
    parents: 'Padres',
    bestFriend: 'Mejor Amigo',
    partner: 'Pareja',
    colleague: 'Jefe / Colega',
    kids: 'Niños',
  },
  styles: {
    heartfelt: 'Emotivo',
    funny: 'Divertido',
    hinglish: 'Hindi / Hinglish',
    formal: 'Formal',
  },
  couponLabel: 'Cupón Sorpresa / Bendición Oculta',
  couponPlaceholder: 'ej., ¡Vale por 1 Chocolate Caliente!',
  photoLabel: 'Foto Polaroid (Solo Local)',
  uploadPhoto: 'Añadir Foto',
  changePhoto: 'Cambiar Foto',
  removePhoto: 'Quitar',
  photoHint: 'Permanece 100% en tu dispositivo dentro de un marco Polaroid.',
  shareCard: 'Compartir Tarjeta',
  linkCopied: 'Enlace Copiado — Listo para Enviar',
  shareHint: 'Copia un enlace con nombre, canción, cupón e idioma.',
  copiedPrefix: 'Copiado:',
  curatedEditions: 'Ediciones Navideñas',
  chooseDesignHeading: 'Elige un Diseño de Tarjeta',
  chooseDesignSubtitle:
    'Selecciona cualquier edición para cambiar el arte y el estilo manteniendo tus nombres y mensaje.',
  selectedLabel: 'Seleccionado',
  songs: [
    'Jingle Bells',
    'Te Deseamos Feliz Navidad',
    'Noche de Paz',
    'Adornen los Salones',
  ],
  footerTagline: 'Noel Atelier · Ediciones de Navidad',
  backToCard: 'Volver a la Tarjeta',
  allDesigns: 'Los 6 Diseños',
  defaultWish:
    'Que tu hogar brille con calidez, risas y la magia serena de la Navidad. Te deseo paz, alegría y momentos inolvidables en el Año Nuevo.',
  presetLabels: ['Clásico', 'Para Familia', 'Para Amigos', 'Poético'],
  presetTexts: [
    'Que tu hogar brille con calidez, risas y la magia serena de la Navidad. Te deseo paz, alegría y momentos inolvidables en el Año Nuevo.',
    'Agradecido por cada recuerdo hermoso que compartimos. Que esta Navidad te abrace con alegría, paz y luz.',
    'Enviando estrellas, noches cálidas y sonrisas infinitas. ¡Por otro año inolvidable de amistad y aventuras!',
    'Bajo el resplandor de la nieve invernal, que cada deseo de tu corazón encuentre su luz más brillante esta Navidad.',
  ],
};

const FR: TranslationBundle = {
  ...EN,
  navCard: 'Carte',
  navPersonalize: 'Personnaliser',
  navDesigns: 'Modèles',
  largeText: 'Aa+ Grand Texte',
  magicSnow: 'Neige Magique',
  replayEnvelope: 'Revoir l’Enveloppe',
  envelopeKicker: 'Un Courrier de Noël vous Attend',
  envelopeFor: 'Tout spécialement pour',
  envelopeFrom: 'Envoyé avec tendresse par',
  tapToOpen: 'Touchez pour Ouvrir',
  skipEnvelope: 'Passer',
  openingEnvelope: 'Ouverture de votre carte...',
  seasonsGreetings: 'Meilleurs Vœux',
  merryChristmas: 'Joyeux Noël',
  withWarmestWishes: 'Avec toute mon affection',
  fromPrefix: 'De',
  defaultRecipient: 'Cher Ami',
  defaultSender: 'Amicalement, Votre Nom',
  cardTiltHint: 'Inclinez la carte ou touchez deux fois le ciel pour le traîneau',
  sharedArrivalNotice: 'Une carte de Noël personnalisée attend',
  scratchTitle: 'Surprise à Gratter',
  scratchPrompt: 'Grattez pour révéler',
  scratchRevealBtn: 'Révéler',
  scratchRefoil: 'Recouvrir',
  scratchRevealedBadge: 'Surprise Dévoilée',
  defaultCoupon: 'Bon pour 1 Chocolat Chaud maison & soirée cocooning !',
  personalizeHeading: 'Personnalisez Votre Carte',
  livePreview: 'Aperçu en direct',
  reset: 'Réinitialiser',
  recipientLabel: 'Nom du Destinataire',
  recipientPlaceholder: 'ex., Camille, Lucas',
  senderLabel: 'De (Votre Nom)',
  senderPlaceholder: 'ex., Claire & Famille',
  wishMessageLabel: 'Message de Noël',
  wishPlaceholder: 'Écrivez votre vœu de Noël...',
  aiHelperTitle: 'Rédiger avec l’IA',
  relationshipLabel: 'Relation',
  styleLabel: 'Ton',
  generateWish: 'Générer un Vœu',
  generatingWish: 'Création...',
  relationships: {
    parents: 'Parents',
    bestFriend: 'Meilleur Ami',
    partner: 'Partenaire',
    colleague: 'Collègue / Responsable',
    kids: 'Enfants',
  },
  styles: {
    heartfelt: 'Chaleureux',
    funny: 'Amusant',
    hinglish: 'Hindi / Hinglish',
    formal: 'Formel',
  },
  couponLabel: 'Bon Cadeau à Gratter / Bénédiction Cachée',
  couponPlaceholder: 'ex., Bon pour 1 Chocolat Chaud !',
  photoLabel: 'Photo Polaroid (Locale)',
  uploadPhoto: 'Ajouter Photo',
  changePhoto: 'Changer Photo',
  removePhoto: 'Supprimer',
  photoHint: 'Reste 100% sur votre appareil dans un cadre Polaroid festif.',
  shareCard: 'Partager la Carte',
  linkCopied: 'Lien Copié — Prêt à Envoyer',
  shareHint: 'Copie un lien avec le nom, la chanson, le bon et la langue.',
  copiedPrefix: 'Copié :',
  curatedEditions: 'Éditions de Fêtes',
  chooseDesignHeading: 'Choisir un Modèle de Carte',
  chooseDesignSubtitle:
    'Cliquez sur une édition pour transformer la carte tout en conservant vos noms et votre message.',
  selectedLabel: 'Sélectionné',
  songs: [
    'Vive le Vent',
    'We Wish You a Merry Christmas',
    'Douce Nuit',
    'Deck the Halls',
  ],
  footerTagline: 'Noel Atelier · Éditions de Noël',
  backToCard: 'Retour à la Carte',
  allDesigns: 'Les 6 Modèles',
  defaultWish:
    'Que votre foyer s’illumine de chaleur, de rires et de la douce magie de Noël. Paix, joie et merveilleux instants pour cette nouvelle année.',
  presetLabels: ['Classique', 'Famille', 'Amis', 'Poétique'],
  presetTexts: [
    'Que votre foyer s’illumine de chaleur, de rires et de la douce magie de Noël. Paix, joie et merveilleux instants pour cette nouvelle année.',
    'Reconnaissant pour chaque souvenir précieux partagé ensemble. Que ce Noël vous enveloppe de douceur et de bonheur.',
    'J’envoie des étoiles et de joyeuses soirées d’hiver. À une nouvelle année inoubliable d’amitié et d’aventures !',
    'Sous la lueur paisible de la neige d’hiver, que chaque souhait de votre cœur brille intensément en cette fête.',
  ],
};

const DE: TranslationBundle = {
  ...EN,
  navCard: 'Grußkarte',
  navPersonalize: 'Gestalten',
  navDesigns: 'Designs',
  largeText: 'Aa+ Große Schrift',
  magicSnow: 'Zauberschnee',
  replayEnvelope: 'Umschlag zeigen',
  envelopeKicker: 'Eine Festliche Weihnachtspost',
  envelopeFor: 'Besonders für',
  envelopeFrom: 'Herzlich gesendet von',
  tapToOpen: 'Zum Öffnen tippen',
  skipEnvelope: 'Überspringen',
  openingEnvelope: 'Siegel wird geöffnet...',
  seasonsGreetings: 'Festliche Grüße',
  merryChristmas: 'Frohe Weihnachten',
  withWarmestWishes: 'Mit den herzlichsten Wünschen',
  fromPrefix: 'Von',
  defaultRecipient: 'Lieber Freund',
  defaultSender: 'Herzlich, Dein Name',
  cardTiltHint: 'Karte neigen oder zweimal auf den Himmel tippen für den Schlitten',
  sharedArrivalNotice: 'Eine persönliche Weihnachtskarte wartet auf',
  scratchTitle: 'Überraschungsgruß',
  scratchPrompt: 'Zum Aufdecken rubbeln',
  scratchRevealBtn: 'Aufdecken',
  scratchRefoil: 'Neu versiegeln',
  scratchRevealedBadge: 'Geheimnis Gelüftet',
  defaultCoupon: 'Gutschein für 1 heiße Schokolade & gemütlichen Abend!',
  personalizeHeading: 'Karte Personalisieren',
  livePreview: 'Live-Vorschau',
  reset: 'Zurücksetzen',
  recipientLabel: 'Empfängername',
  recipientPlaceholder: 'z.B., Hannah, Lukas',
  senderLabel: 'Von (Dein Name)',
  senderPlaceholder: 'z.B., Anna & Familie',
  wishMessageLabel: 'Weihnachtswunsch',
  wishPlaceholder: 'Schreibe deinen Weihnachtswunsch...',
  aiHelperTitle: 'KI-Wunsch schreiben',
  relationshipLabel: 'Beziehung',
  styleLabel: 'Stil',
  generateWish: 'Wunsch erstellen',
  generatingWish: 'Wird verfasst...',
  relationships: {
    parents: 'Eltern',
    bestFriend: 'Bester Freund',
    partner: 'Partner',
    colleague: 'Chef / Kollege',
    kids: 'Kinder',
  },
  styles: {
    heartfelt: 'Herzlich',
    funny: 'Lustig',
    hinglish: 'Hindi / Hinglish',
    formal: 'Formell',
  },
  couponLabel: 'Rubbel-Gutschein / Geheimer Segen',
  couponPlaceholder: 'z.B., Gutschein für 1 heiße Schokolade!',
  photoLabel: 'Polaroid-Foto (Nur lokal)',
  uploadPhoto: 'Foto hinzufügen',
  changePhoto: 'Foto ändern',
  removePhoto: 'Entfernen',
  photoHint: 'Bleibt 100% lokal auf deinem Gerät im festlichen Polaroid-Rahmen.',
  shareCard: 'Karte Teilen',
  linkCopied: 'Link kopiert — Bereit zum Teilen',
  shareHint: 'Kopiert einen persönlichen Link mit Name, Musik, Gutschein und Sprache.',
  copiedPrefix: 'Kopiert:',
  curatedEditions: 'Ausgewählte Festtags-Editionen',
  chooseDesignHeading: 'Kartendesign Wählen',
  chooseDesignSubtitle:
    'Wähle ein Design aus, um Stil und Animation sofort zu wechseln — deine Texte bleiben erhalten.',
  selectedLabel: 'Ausgewählt',
  songs: [
    'Jingle Bells',
    'We Wish You a Merry Christmas',
    'Stille Nacht',
    'Deck the Halls',
  ],
  footerTagline: 'Noel Atelier · Weihnachtliche Karteneditionen',
  backToCard: 'Zur Karte',
  allDesigns: 'Alle 6 Designs',
  defaultWish:
    'Möge dein Zuhause in Wärme, Lachen und dem stillen Zauber der Weihnacht erstrahlen. Friedvolle Feiertage und ein wunderbares neues Jahr!',
  presetLabels: ['Klassisch', 'Familie', 'Freunde', 'Poetisch'],
  presetTexts: [
    'Möge dein Zuhause in Wärme, Lachen und dem stillen Zauber der Weihnacht erstrahlen. Friedvolle Feiertage und ein wunderbares neues Jahr!',
    'Dankbar für jeden kostbaren gemeinsamen Moment. Möge Weihnachten euch Geborgenheit, Freude und Licht schenken.',
    'Ich sende Sternenglanz und gemütliche Winterabende! Auf ein weiteres unvergessliches Jahr voller Freundschaft.',
    'Im stillen Glanz des Winterschnees möge jeder Herzenswunsch in dieser festlichen Zeit hell erleuchten.',
  ],
};

const PT: TranslationBundle = {
  ...EN,
  navCard: 'Cartão',
  navPersonalize: 'Personalizar',
  navDesigns: 'Modelos',
  largeText: 'Aa+ Texto Grande',
  magicSnow: 'Neve Mágica',
  replayEnvelope: 'Rever Envelope',
  envelopeKicker: 'Uma Entrega Festiva Espera por Você',
  envelopeFor: 'Especialmente para',
  envelopeFrom: 'Enviado com carinho por',
  tapToOpen: 'Toque para Abrir',
  skipEnvelope: 'Pular intro',
  openingEnvelope: 'Abrindo seu cartão...',
  seasonsGreetings: 'Boas Festas',
  merryChristmas: 'Feliz Natal',
  withWarmestWishes: 'Com Carinho',
  fromPrefix: 'De',
  defaultRecipient: 'Querido Amigo',
  defaultSender: 'Com carinho, Seu Nome',
  cardTiltHint: 'Incline o cartão ou toque duas vezes no céu para magia natalina',
  sharedArrivalNotice: 'Um cartão de Natal personalizado espera por',
  scratchTitle: 'Bênção Surpresa',
  scratchPrompt: 'Raspe para revelar',
  scratchRevealBtn: 'Revelar',
  scratchRefoil: 'Selar de novo',
  scratchRevealedBadge: 'Surpresa Revelada',
  defaultCoupon: 'Vale 1 Chocolate Quente especial e uma noite acolhedora!',
  personalizeHeading: 'Personalize Seu Cartão',
  livePreview: 'Prévia ao vivo',
  reset: 'Redefinir',
  recipientLabel: 'Nome do Destinatário',
  recipientPlaceholder: 'ex., Beatriz, Pedro',
  senderLabel: 'De (Seu Nome)',
  senderPlaceholder: 'ex., Mariana e Família',
  wishMessageLabel: 'Mensagem de Natal',
  wishPlaceholder: 'Escreva seus votos de Natal...',
  aiHelperTitle: 'Escrever com IA',
  relationshipLabel: 'Relação',
  styleLabel: 'Estilo',
  generateWish: 'Gerar Mensagem',
  generatingWish: 'Escrevendo...',
  relationships: {
    parents: 'Pais',
    bestFriend: 'Melhor Amigo',
    partner: 'Parceiro(a)',
    colleague: 'Chefe / Colega',
    kids: 'Crianças',
  },
  styles: {
    heartfelt: 'Emocionante',
    funny: 'Divertido',
    hinglish: 'Hindi / Hinglish',
    formal: 'Formal',
  },
  couponLabel: 'Vale-Presente Raspadinha / Bênção Oculta',
  couponPlaceholder: 'ex., Vale 1 Chocolate Quente!',
  photoLabel: 'Foto Polaroid (Apenas Local)',
  uploadPhoto: 'Adicionar Foto',
  changePhoto: 'Trocar Foto',
  removePhoto: 'Remover',
  photoHint: 'Fica 100% no seu dispositivo em uma moldura Polaroid festiva.',
  shareCard: 'Compartilhar Cartão',
  linkCopied: 'Link Copiado — Pronto para Enviar',
  shareHint: 'Copia um link com nome, música, vale e idioma.',
  copiedPrefix: 'Copiado:',
  curatedEditions: 'Edições Especiais de Natal',
  chooseDesignHeading: 'Escolha um Modelo de Cartão',
  chooseDesignSubtitle:
    'Clique em qualquer edição para mudar o visual mantendo seus nomes e mensagem.',
  selectedLabel: 'Selecionado',
  songs: [
    'Jingle Bells',
    'Desejamos um Feliz Natal',
    'Noite Feliz',
    'Deck the Halls',
  ],
  footerTagline: 'Noel Atelier · Edições de Natal',
  backToCard: 'Voltar ao Cartão',
  allDesigns: 'Todos os 6 Modelos',
  defaultWish:
    'Que seu lar brilhe com aconchego, risos e a magia serena do Natal. Desejo paz, alegria e realizações neste Natal e no Ano Novo.',
  presetLabels: ['Clássico', 'Família', 'Amigos', 'Poético'],
  presetTexts: [
    'Que seu lar brilhe com aconchego, risos e a magia serena do Natal. Desejo paz, alegria e realizações neste Natal e no Ano Novo.',
    'Gratidão infinita por cada lembrança preciosa juntos. Que este Natal envolva você em paz, carinho e luz.',
    'Enviando luz das estrelas e boas risadas! Que venha mais um ano inesquecível de amizade e aventuras.',
    'Sob o brilho calmo das estrelas de Natal, que cada desejo do seu coração se realize nesta estação encantada.',
  ],
};

const AR: TranslationBundle = {
  ...EN,
  navCard: 'البطاقة',
  navPersonalize: 'تخصيص',
  navDesigns: 'التصاميم',
  largeText: 'Aa+ خط كبير',
  largeTextShort: 'Aa+',
  magicSnow: 'ثلج سحري',
  replayEnvelope: 'إعادة المغلف',
  envelopeKicker: 'رسالة عيد ميلاد فاخرة بانتظارك',
  envelopeFor: 'خصيصاً إلى',
  envelopeFrom: 'بكل محبة من',
  tapToOpen: 'اضغط للفتح',
  skipEnvelope: 'تخطي',
  openingEnvelope: 'جاري فتح البطاقة...',
  seasonsGreetings: 'أطيب التمنيات بالموسم',
  merryChristmas: 'عيد ميلاد مجيد',
  withWarmestWishes: 'مع أطيب التمنيات',
  fromPrefix: 'من',
  defaultRecipient: 'صديقي العزيز',
  defaultSender: 'بكل ود، اسمك',
  cardTiltHint: 'أمل البطاقة أو انقر مرتين على السماء لمفاجأة سانتا',
  sharedArrivalNotice: 'تنتظر بطاقة معايدة مخصصة لـ',
  scratchTitle: 'مفاجأة مخفية',
  scratchPrompt: 'امسح الذهبي للكشف',
  scratchRevealBtn: 'كشف',
  scratchRefoil: 'إعادة التغطية',
  scratchRevealedBadge: 'تم الكشف عن الهدية',
  defaultCoupon: 'قسيمة لكوب شوكولاتة ساخنة وأمسية دافئة!',
  personalizeHeading: 'خصّص بطاقتك',
  livePreview: 'معاينة فورية',
  reset: 'إعادة ضبط',
  recipientLabel: 'اسم المستلم',
  recipientPlaceholder: 'مثال: سارة، كريم',
  senderLabel: 'من (اسمك)',
  senderPlaceholder: 'مثال: ليلى والعائلة',
  wishMessageLabel: 'رسالة التهنئة',
  wishPlaceholder: 'اكتب تهنئتك الدافئة لعيد الميلاد...',
  aiHelperTitle: 'كتابة تهنئة بالذكاء الاصطناعي',
  relationshipLabel: 'العلاقة',
  styleLabel: 'الأسلوب',
  generateWish: 'إنشاء تهنئة',
  generatingWish: 'جاري الكتابة...',
  relationships: {
    parents: 'الوالدين',
    bestFriend: 'أفضل صديق',
    partner: 'الشريك',
    colleague: 'المدير / الزميل',
    kids: 'الأطفال',
  },
  styles: {
    heartfelt: 'دافئ وصادق',
    funny: 'مرح',
    hinglish: 'هندي / هينجليش',
    formal: 'رسمي',
  },
  couponLabel: 'قسيمة هدية مخفية / بركة للمسح',
  couponPlaceholder: 'مثال: قسيمة لكوب شوكولاتة ساخنة!',
  photoLabel: 'صورة بولارويد (محلياً فقط)',
  uploadPhoto: 'إضافة صورة',
  changePhoto: 'تغيير الصورة',
  removePhoto: 'إزالة',
  photoHint: 'تبقى صورتك بأمان على جهازك فقط داخل إطار احتفالي.',
  shareCard: 'مشاركة البطاقة',
  linkCopied: 'تم نسخ الرابط — جاهز للإرسال',
  shareHint: 'ينسخ رابطاً مخصصاً بالاسم والأغنية والقسيمة واللغة.',
  copiedPrefix: 'تم النسخ:',
  curatedEditions: 'إصدارات الأعياد المختارة',
  chooseDesignHeading: 'اختر تصميم البطاقة',
  chooseDesignSubtitle:
    'اختر أي تصميم لتحديث البطاقة والمغلف فوراً مع الحفاظ على الأسماء والرسالة.',
  selectedLabel: 'محدد',
  songs: [
    'أجراس العيد',
    'نتمنى لكم عيداً مجيداً',
    'ليلة صامتة',
    'زينوا القاعات',
  ],
  footerTagline: 'Noel Atelier · إصدارات بطاقات الأعياد',
  backToCard: 'العودة للبطاقة',
  allDesigns: 'جميع التصاميم الـ 6',
  defaultWish:
    'أتمنى أن يمتلئ منزلكم بالدفء والضحك وسحر هذا الموسم الجميل. عيد ميلاد مجيد وعام جديد مليء بالسلام والفرح.',
  presetLabels: ['كلاسيكي', 'للعائلة', 'للأصدقاء', 'شاعري'],
  presetTexts: [
    'أتمنى أن يمتلئ منزلكم بالدفء والضحك وسحر هذا الموسم الجميل. عيد ميلاد مجيد وعام جديد مليء بالسلام والفرح.',
    'ممتن لكل الذكريات الرائعة التي نشاركها معاً. أتمنى أن يغمركم هذا العيد بالسلام والبهجة والمحبة.',
    'أرسل لكم ضوء النجوم وأمسيات شتوية دافئة. إلى عام جديد لا يُنسى من الصداقة والذكريات الجميلة!',
    'تحت بريق ثلج الشتاء والنجوم اللامعة، أتمنى أن تتحقق كل أمنية في قلبكم هذا الموسم.',
  ],
};

const ZH: TranslationBundle = {
  ...EN,
  navCard: '贺卡',
  navPersonalize: '定制内容',
  navDesigns: '贺卡款式',
  largeText: 'Aa+ 大号字体',
  largeTextShort: 'Aa+',
  magicSnow: '魔法雪橇',
  replayEnvelope: '重看信封',
  envelopeKicker: '一份节日心意已送达',
  envelopeFor: '谨致',
  envelopeFrom: '温暖寄语来自',
  tapToOpen: '轻触开启',
  skipEnvelope: '跳过信封',
  openingEnvelope: '正在启封贺卡...',
  seasonsGreetings: '节日问候',
  merryChristmas: '圣诞快乐',
  withWarmestWishes: '致以最温暖的祝福',
  fromPrefix: '来自',
  defaultRecipient: '亲爱的朋友',
  defaultSender: '温暖祝福，你的名字',
  cardTiltHint: '轻移卡片欣赏光泽，或双击夜空召唤圣诞雪橇',
  sharedArrivalNotice: '有一张专属圣诞贺卡正等待',
  scratchTitle: '惊喜刮刮乐',
  scratchPrompt: '轻刮金箔揭晓惊喜',
  scratchRevealBtn: '揭晓',
  scratchRefoil: '重新覆盖',
  scratchRevealedBadge: '惊喜已揭晓',
  defaultCoupon: '凭此券可兑换热可可一杯与温馨冬夜！',
  personalizeHeading: '定制您的贺卡',
  livePreview: '实时预览',
  reset: '重置',
  recipientLabel: '收件人姓名',
  recipientPlaceholder: '例如：林溪、子轩',
  senderLabel: '寄件人姓名',
  senderPlaceholder: '例如：明远及家人',
  wishMessageLabel: '圣诞祝福语',
  wishPlaceholder: '写下您的真挚圣诞祝福...',
  aiHelperTitle: 'AI 灵感代写',
  relationshipLabel: '关系',
  styleLabel: '风格',
  generateWish: '生成祝福语',
  generatingWish: '正在创作...',
  relationships: {
    parents: '父母长辈',
    bestFriend: '挚友',
    partner: '爱人 / 伴侣',
    colleague: '上司 / 同事',
    kids: '小朋友',
  },
  styles: {
    heartfelt: '真挚温暖',
    funny: '风趣幽默',
    hinglish: '印英混搭',
    formal: '庄重得体',
  },
  couponLabel: '刮刮乐礼券 / 隐藏祝福',
  couponPlaceholder: '例如：凭此券兑换一杯热可可！',
  photoLabel: '拍立得照片（仅本地保存）',
  uploadPhoto: '添加照片',
  changePhoto: '更换照片',
  removePhoto: '移除',
  photoHint: '照片仅保留在您的设备本地，装饰于节日拍立得相框中。',
  shareCard: '分享贺卡',
  linkCopied: '链接已复制 — 即可发送',
  shareHint: '复制包含姓名、音乐、礼券与语言的专属链接。',
  copiedPrefix: '已复制：',
  curatedEditions: '精选节日典藏',
  chooseDesignHeading: '选择贺卡设计',
  chooseDesignSubtitle: '点击任意款式即可立即切换贺卡主题、信封与动画效果，并保留您的文字。',
  selectedLabel: '已选中',
  songs: ['铃儿响叮当', '祝你圣诞快乐', '平安夜', '装饰大厅'],
  footerTagline: 'Noel Atelier · 节日贺卡典藏',
  backToCard: '回到贺卡',
  allDesigns: '全部 6 款设计',
  defaultWish:
    '愿温暖、欢笑与冬日星光点亮你的家。祝你圣诞快乐，在新的一年里平安喜乐、万事顺意。',
  presetLabels: ['温馨经典', '致家人', '致好友', '诗意冬日'],
  presetTexts: [
    '愿温暖、欢笑与冬日星光点亮你的家。祝你圣诞快乐，在新的一年里平安喜乐、万事顺意。',
    '感恩我们共同珍藏的每一个温暖瞬间。愿这个圣诞节带给你安康、喜悦与满满的爱。',
    '跨越山海送去星光与欢笑，愿我们的友谊在新的一年里继续闪闪发光，圣诞快乐！',
    '在静谧冬雪与常青松枝的微光下，愿你心中的每个愿望都在这个节日灿烂绽放。',
  ],
};

const JA: TranslationBundle = {
  ...EN,
  navCard: 'カード',
  navPersonalize: 'カスタマイズ',
  navDesigns: 'デザイン',
  largeText: 'Aa+ 文字を拡大',
  largeTextShort: 'Aa+',
  magicSnow: '魔法のそり',
  replayEnvelope: '封筒を見る',
  envelopeKicker: '心温まるクリスマスの贈り物',
  envelopeFor: '大切なあなたへ',
  envelopeFrom: '心を込めて',
  tapToOpen: 'タップして開く',
  skipEnvelope: 'スキップ',
  openingEnvelope: '封蝋を開いています...',
  seasonsGreetings: "Season's Greetings",
  merryChristmas: 'メリークリスマス',
  withWarmestWishes: '愛と感謝を込めて',
  fromPrefix: 'From',
  defaultRecipient: '大切なあなたへ',
  defaultSender: '心を込めて',
  cardTiltHint: 'カードを傾けるか、夜空をダブルタップしてサンタを呼ぼう',
  sharedArrivalNotice: '特別なクリスマスカードが届いています：',
  scratchTitle: 'サプライズ祝福',
  scratchPrompt: 'こすってめくる',
  scratchRevealBtn: '開く',
  scratchRefoil: '元に戻す',
  scratchRevealedBadge: 'サプライズ公開',
  defaultCoupon: 'ホットチョコレート1杯ごちそう券！',
  personalizeHeading: 'カードをカスタマイズ',
  livePreview: 'ライブプレビュー',
  reset: 'リセット',
  recipientLabel: 'お相手の名前',
  recipientPlaceholder: '例：さくら、蓮',
  senderLabel: '差出人（あなたの名前）',
  senderPlaceholder: '例：陽菜＆家族一同',
  wishMessageLabel: 'クリスマスメッセージ',
  wishPlaceholder: '心のこもったメッセージを入力...',
  aiHelperTitle: 'AIでメッセージ作成',
  relationshipLabel: '関係性',
  styleLabel: '雰囲気',
  generateWish: 'メッセージ生成',
  generatingWish: '作成中...',
  relationships: {
    parents: '両親',
    bestFriend: '親友',
    partner: 'パートナー',
    colleague: '上司・同僚',
    kids: '子どもたち',
  },
  styles: {
    heartfelt: '心温まる',
    funny: 'ユーモア',
    hinglish: 'ヒングリッシュ',
    formal: 'フォーマル',
  },
  couponLabel: 'スクラッチ特典・隠しメッセージ',
  couponPlaceholder: '例：ホットチョコレート1杯ごちそう券！',
  photoLabel: 'ポラロイド写真（端末内のみ）',
  uploadPhoto: '写真を追加',
  changePhoto: '写真を変更',
  removePhoto: '削除',
  photoHint: '写真は端末内のみで処理され、ポラロイド風フレームに飾られます。',
  shareCard: 'カードをシェア',
  linkCopied: 'リンクをコピーしました',
  shareHint: '名前・音楽・クーポン・言語を含めた専用リンクをコピーします。',
  copiedPrefix: 'コピー完了:',
  curatedEditions: 'ホリデーコレクション',
  chooseDesignHeading: 'カードデザインを選ぶ',
  chooseDesignSubtitle:
    'お好みのデザインを選ぶと、メッセージを残したまま雰囲気を一新できます。',
  selectedLabel: '選択中',
  songs: [
    'ジングルベル',
    'おめでとうクリスマス',
    'きよしこの夜',
    'ひいらぎかざろう',
  ],
  footerTagline: 'Noel Atelier · ホリデーカードコレクション',
  backToCard: 'カードへ戻る',
  allDesigns: '全6デザイン',
  defaultWish:
    '温かな光と笑顔あふれる素敵なクリスマスになりますように。新しい年が穏やかで実り豊かな一年となりますようお祈りいたします。',
  presetLabels: ['王道', '家族へ', '友人へ', '詩的'],
  presetTexts: [
    '温かな光と笑顔あふれる素敵なクリスマスになりますように。新しい年が穏やかで実り豊かな一年となりますようお祈りいたします。',
    'いつもたくさんの優しさと笑顔をありがとう。心安らぐ温かなクリスマスを過ごせますように。',
    '星空のきらめきと楽しい冬の夜を込めて。これからも素敵な思い出をたくさん作ろうね！メリークリスマス！',
    '静かに舞う雪と星明かりの下で、あなたの願いが優しく輝きますように。',
  ],
};

const RU: TranslationBundle = {
  ...EN,
  navCard: 'Открытка',
  navPersonalize: 'Настроить',
  navDesigns: 'Дизайны',
  largeText: 'Aa+ Крупный текст',
  largeTextShort: 'Aa+',
  magicSnow: 'Магия снега',
  replayEnvelope: 'Конверт',
  envelopeKicker: 'Праздничное письмо ждёт вас',
  envelopeFor: 'Специально для',
  envelopeFrom: 'С теплом от',
  tapToOpen: 'Нажмите, чтобы открыть',
  skipEnvelope: 'Пропустить',
  openingEnvelope: 'Открываем сургучную печать...',
  seasonsGreetings: 'С праздниками',
  merryChristmas: 'С Рождеством',
  withWarmestWishes: 'С самыми тёплыми пожеланиями',
  fromPrefix: 'От',
  defaultRecipient: 'Дорогой друг',
  defaultSender: 'С теплом, Ваше имя',
  cardTiltHint: 'Наклоните открытку или дважды коснитесь неба для саней Санты',
  sharedArrivalNotice: 'Персональная рождественская открытка для',
  scratchTitle: 'Секретное пожелание',
  scratchPrompt: 'Сотрите фольгу',
  scratchRevealBtn: 'Открыть',
  scratchRefoil: 'Скрыть снова',
  scratchRevealedBadge: 'Сюрприз открыт',
  defaultCoupon: 'Купон на 1 чашку горячего шоколада и уютный вечер!',
  personalizeHeading: 'Создайте открытку',
  livePreview: 'Живой просмотр',
  reset: 'Сбросить',
  recipientLabel: 'Имя получателя',
  recipientPlaceholder: 'напр., Анна, Максим',
  senderLabel: 'От кого (Ваше имя)',
  senderPlaceholder: 'напр., Елена и семья',
  wishMessageLabel: 'Рождественское поздравление',
  wishPlaceholder: 'Напишите тёплое поздравление...',
  aiHelperTitle: 'ИИ-генератор пожеланий',
  relationshipLabel: 'Кому',
  styleLabel: 'Стиль',
  generateWish: 'Создать пожелание',
  generatingWish: 'Сочиняем...',
  relationships: {
    parents: 'Родители',
    bestFriend: 'Лучший друг',
    partner: 'Любимый человек',
    colleague: 'Коллега / Руководитель',
    kids: 'Дети',
  },
  styles: {
    heartfelt: 'Душевное',
    funny: 'Весёлое',
    hinglish: 'Хинди / Хинглиш',
    formal: 'Официальное',
  },
  couponLabel: 'Скретч-купон / Тайное пожелание',
  couponPlaceholder: 'напр., Купон на горячий шоколад!',
  photoLabel: 'Фото Полароид (локально)',
  uploadPhoto: 'Добавить фото',
  changePhoto: 'Сменить фото',
  removePhoto: 'Удалить',
  photoHint: 'Фото обрабатывается только на вашем устройстве.',
  shareCard: 'Поделиться открыткой',
  linkCopied: 'Ссылка скопирована',
  shareHint: 'Копирует ссылку с именем, мелодией, купоном и языком.',
  copiedPrefix: 'Скопировано:',
  curatedEditions: 'Праздничная коллекция',
  chooseDesignHeading: 'Выберите дизайн открытки',
  chooseDesignSubtitle:
    'Нажмите на любой дизайн, чтобы сразу обновить оформление, сохранив ваши имена и текст.',
  selectedLabel: 'Выбрано',
  songs: [
    'Jingle Bells',
    'We Wish You a Merry Christmas',
    'Тихая ночь',
    'Deck the Halls',
  ],
  footerTagline: 'Noel Atelier · Рождественская коллекция',
  backToCard: 'К открытке',
  allDesigns: 'Все 6 дизайнов',
  defaultWish:
    'Пусть ваш дом наполнится теплом, смехом и тихим волшебством Рождества. Желаем мира, уюта и чудес в Новом году!',
  presetLabels: ['Классика', 'Семье', 'Друзьям', 'Поэтичное'],
  presetTexts: [
    'Пусть ваш дом наполнится теплом, смехом и тихим волшебством Рождества. Желаем мира, уюта и чудес в Новом году!',
    'Безмерно благодарны за каждое дорогое воспоминание вместе. Пусть это Рождество подарит тепло, радость и свет.',
    'Отправляем звёздный свет, уютные вечера и бесконечное веселье! За новый незабываемый год дружбы и приключений!',
    'Под тихим сиянием зимнего снега пусть каждое желание вашего сердца зажжётся самым ярким светом.',
  ],
};

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: EN,
  hi: HI,
  es: ES,
  fr: FR,
  de: DE,
  pt: PT,
  ar: AR,
  zh: ZH,
  ja: JA,
  ru: RU,
};

export function isSupportedLanguage(code: string | null | undefined): code is LanguageCode {
  if (!code) return false;
  return code in TRANSLATIONS;
}

export function detectBrowserLanguage(): LanguageCode {
  if (typeof navigator === 'undefined') return 'en';
  const candidates = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const raw of candidates) {
    if (!raw) continue;
    const base = raw.toLowerCase().split('-')[0];
    if (isSupportedLanguage(base)) {
      return base;
    }
  }
  return 'en';
}

export function getLanguageMeta(code: LanguageCode): LanguageOption {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
