import type {
  LanguageCode,
  RelationshipKey,
  WishStyleKey,
} from '../i18n/translations';

export interface WishGeneratorOptions {
  language: LanguageCode;
  relationship: RelationshipKey;
  tone: WishStyleKey;
  recipientName?: string;
  previousWish?: string;
}

interface OpeningVariant {
  withName: string;
  withoutName: string;
}

interface LanguagePhraseBank {
  openings: Record<WishStyleKey, OpeningVariant[]>;
  imagery: Record<WishStyleKey, string[]>;
  blessings: Record<RelationshipKey, Record<WishStyleKey, string[]>>;
  closings: Record<WishStyleKey, string[]>;
  joiner?: string;
}

const HISTORY_STORAGE_KEY = 'noel_atelier_wish_hashes_v1';
const MAX_HISTORY_SIZE = 50;

// In-memory cache synced with sessionStorage for zero-latency anti-repeat lookup
let memoryHashOrder: string[] | null = null;
let memoryHashSet: Set<string> | null = null;
let lastOpeningIdx = -1;
let lastImageryIdx = -1;
let lastBlessingIdx = -1;
let lastClosingIdx = -1;

/** Fast deterministic FNV-1a 32-bit hash for normalized wish deduplication */
function hashWish(text: string): string {
  const normalized = text.trim().toLowerCase().replace(/\s+/g, ' ');
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

function loadHistory(): { order: string[]; set: Set<string> } {
  if (memoryHashOrder && memoryHashSet) {
    return { order: memoryHashOrder, set: memoryHashSet };
  }

  let parsed: string[] = [];
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          parsed = arr
            .filter((item): item is string => typeof item === 'string')
            .slice(-MAX_HISTORY_SIZE);
        }
      }
    }
  } catch {
    parsed = [];
  }

  memoryHashOrder = parsed;
  memoryHashSet = new Set(parsed);
  return { order: memoryHashOrder, set: memoryHashSet };
}

function rememberHash(hash: string): void {
  const { order, set } = loadHistory();
  if (set.has(hash)) return;

  order.push(hash);
  set.add(hash);

  while (order.length > MAX_HISTORY_SIZE) {
    const oldest = order.shift();
    if (oldest) {
      set.delete(oldest);
    }
  }

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(order));
    }
  } catch {
    // Ignore storage quota or privacy-mode restrictions
  }
}

function pickIndex(length: number, avoidIndex: number): number {
  if (length <= 1) return 0;
  let idx = Math.floor(Math.random() * length);
  if (idx === avoidIndex) {
    idx = (idx + 1 + Math.floor(Math.random() * (length - 1))) % length;
  }
  return idx;
}

const EN_BANK: LanguagePhraseBank = {
  openings: {
    heartfelt: [
      { withName: '{name}, may this Christmas wrap you in warmth', withoutName: 'May this Christmas wrap you in warmth' },
      { withName: 'Sending you the warmest holiday love, {name},', withoutName: 'Sending you the warmest holiday love' },
      { withName: 'Wishing you a deeply joyful Christmas, {name},', withoutName: 'Wishing you a deeply joyful Christmas' },
      { withName: 'Thinking of you with gratitude this Christmas, {name},', withoutName: 'Thinking of you with gratitude this Christmas' },
      { withName: 'Here is to a peaceful and glowing Christmas, {name},', withoutName: 'Here is to a peaceful and glowing Christmas' },
      { withName: 'May golden holiday light find you today, {name},', withoutName: 'May golden holiday light find you today' },
      { withName: 'Wrapping you in cozy festive cheer, {name},', withoutName: 'Wrapping you in cozy festive cheer' },
    ],
    funny: [
      { withName: '{name}, Santa checked his list twice and somehow you still made it', withoutName: 'Santa checked his list twice and somehow you still made it' },
      { withName: 'Merry Christmas, {name} — calories do not count until January', withoutName: 'Merry Christmas — calories do not count until January' },
      { withName: 'Ho-ho-hope you saved room for dessert, {name},', withoutName: 'Ho-ho-hope you saved room for dessert' },
      { withName: '{name}, may your gifts be expensive and your fruitcake avoidable', withoutName: 'May your gifts be expensive and your fruitcake avoidable' },
      { withName: 'Official holiday notice for {name}: nap guilt-free all week', withoutName: 'Official holiday notice: nap guilt-free all week' },
      { withName: 'Merry Christmas, {name} — let us pretend we are on the Nice List', withoutName: 'Merry Christmas — let us pretend we are on the Nice List' },
      { withName: 'Hey {name}, sleigh-bell season is officially your excuse to over-decorate', withoutName: 'Sleigh-bell season is officially your excuse to over-decorate' },
    ],
    poetic: [
      { withName: 'Beneath the hushed silver of winter starlight, {name},', withoutName: 'Beneath the hushed silver of winter starlight,' },
      { withName: 'Like lanterns glowing soft against December snow, {name},', withoutName: 'Like lanterns glowing soft against December snow,' },
      { withName: 'As evergreen pines whisper old winter songs, {name},', withoutName: 'As evergreen pines whisper old winter songs,' },
      { withName: 'Where candlelight dances on frosted windowpanes, {name},', withoutName: 'Where candlelight dances on frosted windowpanes,' },
      { withName: 'Dil se dualon ka chand roshan ho, {name},', withoutName: 'As midnight bells chime through crisp winter air,' },
      { withName: 'In the quiet shimmer of Yuletide embers, {name},', withoutName: 'In the quiet shimmer of Yuletide embers,' },
      { withName: 'Soft as snowfall and bright as Bethlehem’s star, {name},', withoutName: 'Soft as snowfall and bright as Bethlehem’s star,' },
    ],
    formal: [
      { withName: 'Extending our sincerest Season’s Greetings to you, {name},', withoutName: 'Extending our sincerest Season’s Greetings' },
      { withName: 'Wishing you a distinguished and restful Christmas, {name},', withoutName: 'Wishing you a distinguished and restful Christmas' },
      { withName: 'With warm appreciation this festive season, {name},', withoutName: 'With warm appreciation this festive season' },
      { withName: 'May this holiday season bring gracious renewal, {name},', withoutName: 'May this holiday season bring gracious renewal' },
      { withName: 'Sending timeless wishes of peace and goodwill, {name},', withoutName: 'Sending timeless wishes of peace and goodwill' },
      { withName: 'Please accept our warmest holiday regards, {name},', withoutName: 'Please accept our warmest holiday regards' },
    ],
  },
  imagery: {
    heartfelt: [
      'as twinkling lights and cinnamon warmth fill every corner of home.',
      'amidst fireside laughter, cocoa steam, and gentle snowfall.',
      'with every pine bough and candle shining softly for you.',
      'while winter bells echo with comfort and tender memories.',
      'surrounded by golden fairy lights and unhurried holiday calm.',
      'where gentle carols and warm embraces turn winter bright.',
      'under a calm December sky sparkling with quiet wonder.',
    ],
    funny: [
      'while fairy lights tangle themselves into modern art.',
      'powered by hot cocoa, questionable sweaters, and pure festive chaos.',
      'before the reindeer eat all the good cookies first.',
      'with enough holiday snacks to survive a small blizzard.',
      'as carols play on repeat and wrapping paper flies everywhere.',
      'while pretending we definitely planned our gifts before December 24th.',
      'fueled by festive playlists and maximum cozy blanket energy.',
    ],
    poetic: [
      'may every frost-kissed dawn bloom with gilded serenity.',
      'may starlight weave quiet silver melodies across your nights.',
      'let winter’s hush cradle every unspoken dream in gold.',
      'may the glow of hearth and heaven linger softly in your heart.',
      'each drifting snowflake carries a verse of wonder toward your door.',
      'har shaam sitaron si chamke aur har subah sukoon se bhar jaaye.',
      'may velvet skies pour timeless peace over your winter sanctuary.',
    ],
    formal: [
      'as the year concludes in reflection and festive elegance.',
      'amidst the quiet grace and cherished traditions of winter.',
      'celebrating a season defined by gratitude and goodwill.',
      'marking the close of an inspiring year with poised optimism.',
      'honoring enduring traditions and bright horizons ahead.',
      'in the spirit of harmony, clarity, and seasonal warmth.',
    ],
  },
  blessings: {
    parents: {
      heartfelt: [
        'Thank you for being the steady warmth that makes every Christmas feel like home.',
        'Your boundless love and guidance remain my greatest gift in every season.',
        'May your hearts be repaid tenfold for every joyful holiday you created for us.',
        'Grateful beyond words for your wisdom, kindness, and comforting embrace.',
        'Every cherished family tradition shines brighter because of your devotion.',
        'Wishing you restful days, glowing health, and laughter around the dinner table.',
      ],
      funny: [
        'Thanks for always pretending you love my gift-wrapping skills every year.',
        'May the turkey stay juicy and nobody ask about tech support until Boxing Day.',
        'You deserve extra pie, zero dishes, and full control of the holiday remote.',
        'Proof that you raised an absolute holiday legend — you are welcome!',
        'Wishing you peaceful naps while everyone else argues over board game rules.',
        'May your stockings hold luxury treats and zero assembly-required gadgets.',
      ],
      poetic: [
        'Like ancient evergreens rooted deep in grace, your love shelters every winter.',
        'In the book of my life, your tenderness is the warmest lantern on every page.',
        'May gentle blessings crown your days with health, harmony, and golden rest.',
        'Your blessings are the quiet starlight guiding our family through every year.',
        'Maa-Baap ki duayein hi har mausam ko tyohaar bana deti hain.',
        'May every sunrise reward your selfless care with tranquil joy.',
      ],
      formal: [
        'We remain deeply grateful for your enduring grace, counsel, and family stewardship.',
        'May this season reward your generosity with serenity, health, and distinguished joy.',
        'Honoring your steadfast kindness and wishing you a wonderfully restful holiday.',
        'May the warmth of family gatherings bring you lasting comfort and pride.',
        'With profound gratitude for every milestone you have thoughtfully supported.',
        'Wishing you abundant well-being and harmonious celebrations this winter.',
      ],
    },
    bestFriend: {
      heartfelt: [
        'Life is infinitely brighter with a loyal friend like you by my side.',
        'Here is to another year of late-night talks, shared laughs, and unforgettable memories.',
        'Grateful for every moment you turned an ordinary day into pure celebration.',
        'May your holidays overflow with the exact kindness you effortlessly give everyone.',
        'Distance or time never dims how lucky I am to call you my best friend.',
        'Wishing you bold adventures, cozy evenings, and joy that stays all year.',
      ],
      funny: [
        'Thanks for keeping all my secrets off Santa’s Naughty List this year.',
        'If we get coal, at least we can start a legendary winter barbecue together.',
        'May your mug stay full, your group chats chaotic, and your errands minimal.',
        'Best gift of the year? Still having me as your favorite troublemaker.',
        'Let us promise to spend responsibly right after one more festive treat.',
        'Cheers to matching ugly sweaters and zero regrets until January 2nd.',
      ],
      poetic: [
        'True friendship is a winter hearth whose golden embers never fade away.',
        'Through turning seasons and starry nights, our laughter remains my favorite carol.',
        'Dosti ka yeh ujala har December ko chandni sa khaas bana deta hai.',
        'May fortune walk beside you and paint your coming year in radiant hues.',
        'Like twin lanterns braving winter wind, our bond keeps every mile warm.',
        'May serendipity greet your footsteps with wonder, music, and bright horizons.',
      ],
      formal: [
        'I deeply value our enduring friendship and the thoughtful camaraderie we share.',
        'May the holidays grant you well-deserved leisure and renewed inspiration.',
        'Wishing you continued fulfillment, prosperity, and memorable winter gatherings.',
        'Grateful for your steadfast friendship throughout a remarkable year.',
        'May the coming year bring rewarding milestones and gracious moments.',
        'Sending my highest regards and warmest wishes for a splendid holiday season.',
      ],
    },
    partner: {
      heartfelt: [
        'Every snowy evening feels enchanted simply because I get to share it with you.',
        'You are my favorite home, my sweetest comfort, and my brightest Christmas wish.',
        'Holding your hand through winter lights is the only gift my heart ever asks for.',
        'Thank you for filling my year with tenderness, laughter, and quiet devotion.',
        'With you beside me, even the coldest December turns into golden spring.',
        'Here is to slow mornings, warm hugs, and a lifetime of Christmases together.',
      ],
      funny: [
        'I promise to share the warm blanket — at least 40 percent of it — this Christmas.',
        'You are the marshmallow to my cocoa and the only person I let steal my fries.',
        'All I want for Christmas is you… and maybe extra cinnamon rolls.',
        'Thanks for loving me even when I sing holiday carols dramatically off-key.',
        'No mistletoe required, though I fully support keeping it up all winter.',
        'My favorite holiday tradition is watching you pretend you did not peek at gifts.',
      ],
      poetic: [
        'In your eyes, a thousand Christmas lanterns find their truest reflection.',
        'Tum saath ho toh har sard shaam gulabi roshni mein dhal jaati hai.',
        'Let snowfall hush the world while our hearts keep their timeless rhythm.',
        'You are the quiet poem written across every winter sky I gaze upon.',
        'May our love glow brighter than Orion over silent evergreen hills.',
        'Every heartbeat whispers gratitude for the magic we weave together.',
      ],
      formal: [
        'Sharing this season with you brings immeasurable grace and quiet happiness.',
        'May our celebrations be filled with elegance, devotion, and treasured serenity.',
        'Deeply appreciative of the harmony and warmth you bring into our lives.',
        'Wishing us a luminous holiday season and a splendid year ahead together.',
        'Every milestone we celebrate side by side grows richer with each passing winter.',
        'With my deepest affection and admiration this Christmas season.',
      ],
    },
    colleague: {
      heartfelt: [
        'Working alongside your dedication and positivity has made this year truly rewarding.',
        'Thank you for your generous collaboration, sharp insight, and steady kindness.',
        'Wishing you a restorative holiday break surrounded by the people you love most.',
        'May you step away from deadlines into cozy evenings and well-earned joy.',
        'Your teamwork turned challenging milestones into proud shared achievements.',
        'Here is to recharging deeply and stepping into a bright, inspiring New Year.',
      ],
      funny: [
        'May your inbox stay miraculously silent and your Out-of-Office reply reign supreme.',
        'Wishing you zero surprise meetings and maximum festive snacks all week.',
        'May the only spreadsheet you see until January be a list of holiday desserts.',
        'Here is to surviving another year of calls that could have been emails!',
        'Let us circle back on New Year resolutions sometime around mid-February.',
        'May your coffee be strong before break and your naps even stronger during it.',
      ],
      poetic: [
        'May winter stillness restore the creative spark you shared so generously all year.',
        'Like steady northern stars, your craft and integrity light every shared endeavor.',
        'May quiet festive evenings reward your hard work with golden calm.',
        'As one chapter closes in triumph, may the next unfold with fresh brilliance.',
        'Wishing your winter pause be rich with music, warmth, and renewed vision.',
        'May harmony and inspiration illuminate every path you choose next year.',
      ],
      formal: [
        'Thank you for your valued partnership, leadership, and excellence throughout the year.',
        'Wishing you and your family a restful holiday season and continued prosperity.',
        'We deeply appreciate your collaboration and look forward to shared success ahead.',
        'May the festive recess bring welcome rejuvenation and rewarding new opportunities.',
        'With sincere gratitude for your professionalism and remarkable contributions.',
        'Extending best wishes for a distinguished holiday and a thriving New Year.',
      ],
    },
    kids: {
      heartfelt: [
        'May Santa’s sleigh drop extra wonder, giggles, and magical surprises right for you!',
        'Keep dreaming big, shining bright, and spreading your joyful holiday sparkle.',
        'Wishing you cocoa with mountain-high marshmallows and unforgettable playtime.',
        'Every twinkling star tonight is cheering for your kind heart and big smile.',
        'May your Christmas morning burst with exciting adventures and cozy family hugs.',
        'You make the holiday season ten times more magical just by being you!',
      ],
      funny: [
        'Quick tip: leave extra chocolate-chip cookies so Rudolph does a victory dance!',
        'Hope your stocking is stuffed to the ceiling with awesome toys and zero broccoli.',
        'Santa’s elves told me you deserve extra giggles and epic snowball victories.',
        'Warning: opening presents at 5 AM may cause parents to need giant mugs of coffee!',
        'May your candy canes never snap and your snowman win best-dressed on the block.',
        'Reindeer radar confirms maximum fun is heading straight down your chimney!',
      ],
      poetic: [
        'Listen closely to the night wind — silver sleigh bells are singing just for you.',
        'May fairy lights paint storybook castles across your sweetest winter dreams.',
        'Each snowflake tumbling from the moon brings a pocketful of tiny miracles.',
        'Let wonder guide your footsteps through sparkling mornings and enchanted tales.',
        'Tonight the North Star winks softly above your roof with golden magic.',
        'May your laughter chime sweeter than every holiday bell across the snow.',
      ],
      formal: [
        'Wishing a wonderfully bright young star a joyful and memorable Christmas celebration.',
        'May your holiday be filled with curiosity, delightful stories, and cheerful discoveries.',
        'Sending warm seasonal encouragement for a year of exciting learning and happiness.',
        'May festive traditions bring you proud smiles and cherished family time.',
        'With cheerful holiday regards for a magical season and a splendid New Year.',
        'Wishing you boundless wonder, kindness, and joyful holiday moments.',
      ],
    },
    general: {
      heartfelt: [
        'May your home overflow with laughter, gentle peace, and cherished togetherness.',
        'Wishing you comforting moments, bright blessings, and joy that lingers long after December.',
        'May every wish in your heart find warmth, kindness, and beautiful fulfillment.',
        'Here is to slow winter evenings, shared smiles, and fresh hope for tomorrow.',
        'May peace settle gently over your household and brighten every day ahead.',
        'Wishing you health, harmony, and heartfelt memories with everyone you hold dear.',
      ],
      funny: [
        'May your holiday spirit stay high and your untangling-lights frustration stay at zero.',
        'Wishing you full plates, comfy sweaters, and relatives who only tell short stories.',
        'May every gift fit perfectly and nobody gift you a singing wall fish this year.',
        'Here is to festive playlists, endless snacks, and guilt-free winter hibernation!',
        'May Santa bring everything on your wishlist — and forget the receipt for the calories.',
        'Wishing you joyous chaos, sparkling drinks, and the coziest couch spot in town.',
      ],
      poetic: [
        'May golden peace settle like fresh snow over every doorway you love.',
        'Khushiyon ke deep jalein aur har khwaab sitaron sa roshan ho jaaye.',
        'Let winter’s quiet symphony bless your spirit with renewal and grace.',
        'May hope rise radiant as morning light across crystal-frosted hills.',
        'Every candle lit tonight whispers harmony, courage, and luminous days ahead.',
        'May the music of the season linger softly in your heart all year long.',
      ],
      formal: [
        'Wishing you and yours a serene holiday season filled with dignity and joy.',
        'May peace, good health, and meaningful success accompany you into the New Year.',
        'Extending timeless greetings of goodwill and appreciation this festive season.',
        'May the celebrations bring gracious fellowship and bright prospects ahead.',
        'With warm seasonal wishes for enduring prosperity and winter tranquility.',
        'Wishing you a refined, joyful Christmas and an auspicious New Year.',
      ],
    },
  },
  closings: {
    heartfelt: [
      'Merry Christmas and a radiant New Year!',
      'Wishing you love and light all season long.',
      'Warmest hugs and joyful holidays always.',
      'May peace and wonder follow you into the New Year.',
      'Cheers to a glowing, love-filled Christmas!',
      'Forever wishing you cozy nights and bright tomorrows.',
    ],
    funny: [
      'Stay merry, stay cozy, and save me a cookie!',
      'Merry Christmas — now go enjoy that extra slice of cake!',
      'Have a sleigh-tacular holiday and an epic New Year!',
      'Jingle all the way to the snack table!',
      'Keep calm and cocoa on this Christmas!',
      'Wishing you peak cozy vibes and maximum holiday fun!',
    ],
    poetic: [
      'May starlight guard your New Year with grace.',
      'Merry Christmas — may winter’s magic stay within you.',
      'Forever bathed in Yuletide gold and serenity.',
      'Shubh Christmas — khushiyon ka yeh silsila bana rahe.',
      'Peace, poetry, and radiant dawns await you.',
      'Until spring wakes, may your hearth forever shine.',
    ],
    formal: [
      'Warmest wishes for a joyous Christmas and prosperous New Year.',
      'Season’s Greetings and best regards for the year ahead.',
      'Wishing you peace, health, and distinguished success.',
      'May the New Year unfold with grace and achievement.',
      'With highest seasonal regards and warm appreciation.',
      'Joyous holidays and a most auspicious New Year.',
    ],
  },
};

const HI_BANK: LanguagePhraseBank = {
  openings: {
    heartfelt: [
      { withName: '{name}, इस क्रिसमस आपका जीवन प्यार और रोशनी से भर जाए', withoutName: 'इस क्रिसमस आपका जीवन प्यार और रोशनी से भर जाए' },
      { withName: 'दिल की गहराइयों से मेरी क्रिसमस, {name},', withoutName: 'दिल की गहराइयों से मेरी क्रिसमस,' },
      { withName: 'सर्दियों की इस सुनहरी शाम में, {name},', withoutName: 'सर्दियों की इस सुनहरी शाम में,' },
      { withName: 'ढेर सारी दुआओं के साथ क्रिसमस मुबारक, {name},', withoutName: 'ढेर सारी दुआओं के साथ क्रिसमस मुबारक,' },
      { withName: '{name}, ईश्वर करे यह त्योहार आपके घर में असीम सुख लाए', withoutName: 'ईश्वर करे यह त्योहार आपके घर में असीम सुख लाए' },
      { withName: 'क्रिसमस की पावन बेला पर आपके लिए, {name},', withoutName: 'क्रिसमस की पावन बेला पर,' },
    ],
    funny: [
      { withName: '{name}, सांता ने लिस्ट दो बार चेक की और फिर भी आपका नाम बच गया', withoutName: 'सांता ने लिस्ट दो बार चेक की और फिर भी आपका नाम बच गया' },
      { withName: 'मेरी क्रिसमस {name} — आज केक खाने पर कोई कैलोरी नहीं गिनी जाएगी', withoutName: 'मेरी क्रिसमस — आज केक खाने पर कोई कैलोरी नहीं गिनी जाएगी' },
      { withName: 'अरे {name}, प्लम केक और हॉट चॉकलेट पर पूरा हक जमा लो', withoutName: 'प्लम केक और हॉट चॉकलेट पर पूरा हक जमा लो' },
      { withName: '{name}, उम्मीद है सांता इस बार मोज़ों में असली गिफ्ट डालेंगे', withoutName: 'उम्मीद है सांता इस बार मोज़ों में असली गिफ्ट डालेंगे' },
      { withName: 'खास क्रिसमस अलर्ट {name} के लिए: आज सिर्फ़ मस्ती और मिठाई', withoutName: 'खास क्रिसमस अलर्ट: आज सिर्फ़ मस्ती और मिठाई' },
      { withName: '{name}, क्रिसमस ट्री की तरह आपकी मुस्कुराहट भी 24 घंटे जगमगाए', withoutName: 'क्रिसमस ट्री की तरह आपकी मुस्कुराहट भी 24 घंटे जगमगाए' },
    ],
    poetic: [
      { withName: 'सितारों की चाँदनी और दिसंबर की सर्द हवाओं में, {name},', withoutName: 'सितारों की चाँदनी और दिसंबर की सर्द हवाओं में,' },
      { withName: 'जगमगाते दीपों और बर्फ़ीली फिज़ाओं के बीच, {name},', withoutName: 'जगमगाते दीपों और बर्फ़ीली फिज़ाओं के बीच,' },
      { withName: 'दिल से निकली हर दुआ आज सितारा बन जाए, {name},', withoutName: 'दिल से निकली हर दुआ आज सितारा बन जाए,' },
      { withName: 'नर्म ओस और सुनहरी रोशनी की इस रात में, {name},', withoutName: 'नर्म ओस और सुनहरी रोशनी की इस रात में,' },
      { withName: 'ख़्वाबों के आँगन में खुशियों की बर्फ़बारी हो, {name},', withoutName: 'ख़्वाबों के आँगन में खुशियों की बर्फ़बारी हो,' },
      { withName: 'चुपके से सांता की घंटियाँ एक नज़्म गुनगुनाती हैं, {name},', withoutName: 'चुपके से सांता की घंटियाँ एक नज़्म गुनगुनाती हैं,' },
    ],
    formal: [
      { withName: 'आदरणीय {name}, आपको क्रिसमस की हार्दिक शुभकामनाएँ', withoutName: 'आपको क्रिसमस की हार्दिक शुभकामनाएँ' },
      { withName: '{name}, इस पावन पर्व पर सादर शुभकामनाएँ प्रेषित हैं', withoutName: 'इस पावन पर्व पर सादर शुभकामनाएँ प्रेषित हैं' },
      { withName: 'क्रिसमस और नववर्ष के शुभ अवसर पर, {name},', withoutName: 'क्रिसमस और नववर्ष के शुभ अवसर पर,' },
      { withName: 'सद्भाव और सम्मान के साथ मेरी क्रिसमस, {name},', withoutName: 'सद्भाव और सम्मान के साथ मेरी क्रिसमस,' },
      { withName: '{name}, इस मंगलमय पर्व पर हार्दिक अभिनंदन', withoutName: 'इस मंगलमय पर्व पर हार्दिक अभिनंदन' },
    ],
  },
  imagery: {
    heartfelt: [
      'जब झिलमिलाती रोशनियाँ और मीठी धुनें हर कोने को महका रही हैं।',
      'जहाँ अपनों की हँसी और गरमा-गरम चाय से सर्दी भी सुहानी लगे।',
      'जगमगाते क्रिसमस ट्री की तरह हर पल सुनहरी उम्मीदों से सजे।',
      'स्नेह, शांति और प्यारी यादों की सौगात हर दरवाज़े पर दस्तक दे।',
      'सर्द रात की खामोशी में खुशियों की सौंधी खुशबू घुलती रहे।',
      'जहाँ हर मोमबत्ती आपके लिए नई उमंग और सुकून लेकर जले।',
    ],
    funny: [
      'जब तक रज़ाई से बाहर निकलने का कोई रिस्क न लेना पड़े।',
      'और फेयरी लाइट्स बिना उलझे खुद-ब-खुद चमकती रहें।',
      'प्लम केक का सबसे बड़ा टुकड़ा बिना किसी बहस के आपको मिले।',
      'जब सांता के रेनडियर भी आपकी पार्टी की तारीफ़ करें।',
      'बिना किसी डाइट टेंशन के गरमा-गरम चॉकलेट का मज़ा दोगुना हो।',
      'और गिफ्ट रैपिंग खोलते ही चेहरे पर हज़ार वॉट की हँसी आ जाए।',
    ],
    poetic: [
      'हर शाम जुगनुओं सी चमके और हर सहर सुकून की शायरी लिखे।',
      'आसमाँ का हर तारा आपकी झोली में अनगिनत मुस्कानें रख जाए।',
      'सर्द हवाएँ आपकी राहों से हर ग़म चुपचाप उड़ा ले जाएँ।',
      'दिसंबर की यह रुत आपके दिल में सुनहरी उम्मीदों के फूल खिलाए।',
      'रौशनी का कारवाँ आपके घर-आँगन में हमेशा ठहरा रहे।',
      'हर घंटी की गूँज आपके लिए मोहब्बत और बरकत का पैगाम लाए।',
    ],
    formal: [
      'यह उत्सव आपके जीवन में नवीन ऊर्जा और सद्भावना का संचार करे।',
      'परंपरा, सौहार्द और कृतज्ञता के इस सुंदर अवसर पर।',
      'वर्ष के सफल समापन और उज्ज्वल भविष्य की कामना के साथ।',
      'शांति, समृद्धि और सौम्य उत्सव की मंगल भावनाओं सहित।',
      'आपका परिवार सदा उत्तम स्वास्थ्य और गौरव से परिपूर्ण रहे।',
    ],
  },
  blessings: {
    parents: {
      heartfelt: [
        'आपका आशीर्वाद और स्नेह ही हमारे हर त्योहार की असली रौनक है।',
        'आपके बिना कोई भी ख़ुशी पूरी नहीं — ईश्वर आपको सदा स्वस्थ और प्रसन्न रखे।',
        'आपने जो प्यार हमें दिया, वही हमारी सबसे अनमोल क्रिसमस सौगात है।',
        'ईश्वर करे आपका हर दिन सुख, शांति और मुस्कुराहटों से भरा रहे।',
        'आपकी छाया में हर सर्दी गरमाहट और भरोसे से भर जाती है।',
      ],
      funny: [
        'शुक्रिया कि आप हर साल मेरी टेढ़ी-मेढ़ी गिफ्ट रैपिंग की भी तारीफ़ करते हैं!',
        'आज किचन की छुट्टी और टीवी रिमोट पर 100% आपका राज रहे!',
        'आपने इतना लाजवाब बच्चा पाला है, यही सबसे बड़ा क्रिसमस गिफ्ट है!',
        'उम्मीद है सांता आपके लिए ढेर सारा आराम और ज़ीरो काम लेकर आएँ!',
        'आज एक्स्ट्रा केक खाने पर कोई रोक-टोक नहीं चलेगी!',
      ],
      poetic: [
        'माँ-बाप की दुआएँ वो चिराग़ हैं जो हर सर्द रात को सवेरा बना देती हैं।',
        'आपके आँचल की छाँव में हर मौसम जन्नत से कम नहीं लगता।',
        'ईश्वर आपकी उम्र में सेहत, सुकून और सुनहरी खुशियाँ लिख दे।',
        'आप हमारे जीवन के वो ध्रुव तारे हैं जिनकी चमक कभी कम नहीं होती।',
        'हर दुआ में बस आपकी सलामती और मुस्कुराहट की आरज़ू रहती है।',
      ],
      formal: [
        'आपके स्नेह, संस्कार और मार्गदर्शन के लिए हृदय से कोटि-कोटि आभार।',
        'प्रभु से प्रार्थना है कि आपको उत्तम स्वास्थ्य एवं दीर्घायु प्राप्त हो।',
        'आपके आशीर्वाद से हमारा परिवार सदा उन्नति और आनंद के पथ पर अग्रसर रहे।',
        'इस पावन पर्व पर आपके सुखद और शांतिपूर्ण जीवन की मंगल कामना है।',
      ],
    },
    bestFriend: {
      heartfelt: [
        'तुम्हारी जैसी सच्ची दोस्ती के बिना साल अधूरा है — हमेशा यूँ ही साथ रहना।',
        'हर मुश्किल को हँसी में बदलने के लिए दिल से शुक्रिया मेरे यार।',
        'दुआ है कि नया साल तुम्हारे सारे बड़े सपने सच कर दे।',
        'तुम्हारी हँसी और साथ मेरी ज़िंदगी का सबसे खूबसूरत तोहफ़ा है।',
        'चाहे जितनी भी दूरी हो, हमारी यारी की गर्माहट कभी कम नहीं होगी।',
      ],
      funny: [
        'शुक्रिया कि तुमने मेरे सारे राज़ सांता की नॉटी लिस्ट से बचाकर रखे!',
        'गिफ्ट भले छोटा हो, लेकिन तुम्हारी ट्रीट बिलकुल बड़ी होनी चाहिए!',
        'इस क्रिसमस कसम खाओ कि प्लान बनाकर आखिरी मिनट पर कैंसिल नहीं करोगे!',
        'अगर सांता ने कोयला दिया तो हम उसी पर शानदार विंटर बारबेक्यू कर लेंगे!',
        'तुम्हारे जैसा मस्त दोस्त मिलना ही मेरी साल की सबसे बड़ी लॉटरी है!',
      ],
      poetic: [
        'सच्ची दोस्ती वो अलाव है जो सबसे सर्द दिसंबर में भी दिल को गरम रखे।',
        'यारी का यह रिश्ता सितारों से भी ज़्यादा रोशन और अनमोल रहे।',
        'हमारी हँसी की गूँज हर नए साल की सबसे खूबसूरत धुन बनी रहे।',
        'दुआ है हर मोड़ पर कामयाबी और खुशबूदार पल तुम्हारा इस्तकबाल करें।',
        'तुम साथ हो तो हर साधारण शाम भी क्रिसमस की महफ़िल बन जाती है।',
      ],
      formal: [
        'हमारी अटूट मित्रता और आपके स्नेहपूर्ण सहयोग के लिए हृदय से धन्यवाद।',
        'कामना है कि यह अवकाश आपके लिए आनंद और नई प्रेरणा लेकर आए।',
        'आगामी वर्ष में आपको अभूतपूर्व सफलता और सुख-शांति प्राप्त हो।',
        'आपकी मित्रता सदैव हमारे जीवन को समृद्ध करती रहे।',
      ],
    },
    partner: {
      heartfelt: [
        'तुम्हारा हाथ थामे हर सर्द शाम किसी ख़ूबसूरत ख़्वाब से कम नहीं लगती।',
        'मेरी हर क्रिसमस दुआ में बस तुम्हारा साथ और मुस्कुराहट बसी है।',
        'तुम मेरे जीवन की सबसे प्यारी रोशनी और सबसे मीठा सुकून हो।',
        'हर साल तुम्हारे साथ और भी ज़्यादा मोहब्बत और यादें जुड़ती जाएँ।',
        'तुम्हारे होने से ही हर त्योहार दिल को छू जाने वाला बन जाता है।',
      ],
      funny: [
        'वादा है इस क्रिसमस कंबल का कम से कम आधा हिस्सा तुम्हें ज़रूर दूँगा!',
        'तुम मेरी हॉट चॉकलेट की मिठास हो — बस मेरे फ्राइज़ कम चुराना!',
        'सांता से सिर्फ़ तुम्हें माँगा था, पर साथ में एक्स्ट्रा केक भी चलेगा!',
        'मेरे बेसुरे क्रिसमस गाने झेलने के लिए तुम्हें गोल्ड मेडल मिलना चाहिए!',
        'तुम्हारी मुस्कान के आगे क्रिसमस लाइट्स भी फीकी पड़ जाती हैं!',
      ],
      poetic: [
        'तुम्हारी आँखों की चमक में हज़ार क्रिसमस चिराग़ों की रौशनी बसती है।',
        'तुम पास हो तो दिसंबर की ठंड भी गुलाबी बहार बन जाती है।',
        'ख़ामोश बर्फ़बारी में हमारे दिलों की धड़कन सबसे प्यारा गीत गाती है।',
        'मोहब्बत की यह सुनहरी लौ हर नए साल में और निखरती जाए।',
        'चाँद-सितारे गवाह रहें, मेरी हर दुआ का पहला लफ़्ज़ तुम हो।',
      ],
      formal: [
        'आपके स्नेहपूर्ण साथ ने इस पूरे वर्ष को अत्यंत विशेष और मधुर बना दिया।',
        'कामना है कि हमारा साथ सदैव सौहार्द, प्रेम और सम्मान से सजा रहे।',
        'इस पावन पर्व पर आपके आनंद और सुखद भविष्य की हृदय से कामना है।',
        'आपके साथ बिताया हर उत्सव जीवन की अमूल्य धरोहर है।',
      ],
    },
    colleague: {
      heartfelt: [
        'पूरे साल आपके सहयोग और सकारात्मक ऊर्जा ने हर काम को शानदार बना दिया।',
        'काम की भागदौड़ से दूर अब परिवार के साथ सुकून भरे पल बिताइए।',
        'आपकी मेहनत और टीम भावना के लिए दिल से सराहना और शुभकामनाएँ।',
        'आशा है यह छुट्टियाँ आपको नई ताज़गी और अनगिनत खुशियाँ दें।',
        'आपके साथ काम करना इस वर्ष का सबसे सुखद अनुभव रहा।',
      ],
      funny: [
        'दुआ है कि इस हफ्ते आपका इनबॉक्स शांत रहे और कोई मीटिंग न आए!',
        'छुट्टियों में सिर्फ़ केक की स्लाइस गिनें, एक्सेल शीट बिलकुल नहीं!',
        'आख़िरकार हमने एक और साल बिना कॉफ़ी ख़त्म हुए पार कर ही लिया!',
        'आउट-ऑफ़-ऑफ़िस मेल लगाकर आराम से क्रिसमस का जश्न मनाइए!',
        'नए साल के टारगेट जनवरी में देखेंगे — अभी बस जश्न का वक़्त है!',
      ],
      poetic: [
        'सर्दियों का यह विराम आपकी रचनात्मकता को नई सुनहरी उड़ान दे।',
        'आपकी लगन और निष्ठा किसी ध्रुव तारे की तरह राह रोशन करती है।',
        'मेहनत के बाद मिली यह छुट्टी आपके मन को गहरे सुकून से भर दे।',
        'नया अध्याय आपके करियर में यश और नई उपलब्धियों की रोशनी लाए।',
      ],
      formal: [
        'इस वर्ष आपके उत्कृष्ट योगदान, नेतृत्व और सहयोग के लिए सादर आभार।',
        'आपको एवं आपके परिवार को क्रिसमस की हार्दिक बधाई और समृद्ध नववर्ष की शुभकामनाएँ।',
        'हम आगामी वर्ष में भी सफल सहभागिता और नवीन कीर्तिमानों की कामना करते हैं।',
        'आपकी कार्यकुशलता और समर्पण सदैव प्रेरणादायक रहे हैं।',
      ],
    },
    kids: {
      heartfelt: [
        'सांता तुम्हारे लिए ढेर सारे खिलौने, मीठी चॉकलेट और जादुई खुशियाँ लेकर आएँ!',
        'हमेशा ऐसे ही हँसते रहो, बड़े सपने देखो और सबका दिल जीतते रहो।',
        'तुम्हारी प्यारी मुस्कान से ही घर में असली क्रिसमस का जादू खिलता है।',
        'ईश्वर करे तुम्हारी हर सुबह खेल, कहानियों और खुशियों से भरी हो।',
        'मज़ेदार छुट्टियों और ढेर सारे प्यार के साथ मेरी क्रिसमस छोटे चैंपियन!',
      ],
      funny: [
        'सांता के लिए एक्स्ट्रा कुकीज़ रखना, वरना रुडोल्फ नाराज़ हो सकता है!',
        'उम्मीद है तुम्हारे मोज़े में सिर्फ़ शानदार खिलौने हों, हरी सब्ज़ी नहीं!',
        'सुबह 5 बजे गिफ्ट खोलकर मम्मी-पापा को चौंकाने के लिए तैयार हो जाओ!',
        'कैंडी केन और चॉकलेट का पूरा खज़ाना आज सिर्फ़ तुम्हारा है!',
        'सांता के एल्फ़्स ने बताया है कि तुम इस साल के सुपरस्टार किड हो!',
      ],
      poetic: [
        'ध्यान से सुनो — रात की हवा में सांता की चाँदी सी घंटियाँ तुम्हारे लिए बज रही हैं।',
        'परी-कथाओं के सितारे आज तुम्हारे मीठे सपनों में सुनहरे महल सजाएँ।',
        'हर गिरता हिमकण तुम्हारे लिए एक नन्हा सा जादुई तोहफ़ा लेकर आया है।',
        'तुम्हारी खिलखिलाहट क्रिसमस की हर घंटी से भी ज़्यादा मधुर है।',
      ],
      formal: [
        'उज्ज्वल भविष्य के नन्हे सितारे को क्रिसमस की स्नेहभरी शुभकामनाएँ।',
        'कामना है कि नया वर्ष आपके लिए ज्ञान, आनंद और नई उपलब्धियाँ लाए।',
        'इस उत्सव पर आपको ढेर सारी खुशियाँ और परिवार का स्नेह प्राप्त हो।',
        'आप सदैव जिज्ञासु, प्रसन्न और सफल बने रहें।',
      ],
    },
    general: {
      heartfelt: [
        'आपका घर सुख, शांति, सेहत और अपनों की मुस्कान से सदा आबाद रहे।',
        'हर दुआ पूरी हो और आने वाला वर्ष आपके जीवन में नई खुशियाँ लेकर आए।',
        'इस क्रिसमस आपके जीवन में प्रेम, करुणा और अनगिनत सुनहरे पल जुड़ें।',
        'अपनों के साथ बिताया हर लम्हा यादगार और मंगलमय बने।',
        'ईश्वर की कृपा और खुशियों की बरसात आपके परिवार पर सदा बनी रहे।',
      ],
      funny: [
        'उम्मीद है गिफ्ट मनपसंद मिलें और प्लम केक कभी ख़त्म न हो!',
        'रज़ाई, कॉफ़ी और फेस्टिव गानों के साथ फुल मस्ती वाला क्रिसमस हो!',
        'इस क्रिसमस टेंशन को छुट्टी दें और हँसी-मज़ाक को ओवरटाइम पर रखें!',
        'सांता आपकी हर विशलिस्ट पूरी करें — बिल की चिंता किए बिना!',
      ],
      poetic: [
        'खुशियों के दीप जलें और हर ख़्वाब सितारों सा जगमगा उठे।',
        'सर्द मौसम की यह पाक रात आपके जीवन में नई सुबह का उजाला लाए।',
        'हर मोमबत्ती की लौ आपके लिए सुकून, सेहत और मोहब्बत का पैगाम लिखे।',
        'दिसंबर की मिठास और उम्मीदों की चमक साल भर आपके साथ रहे।',
      ],
      formal: [
        'आपको एवं आपके समस्त परिवार को क्रिसमस और नववर्ष की मंगलमय शुभकामनाएँ।',
        'प्रभु से प्रार्थना है कि नया वर्ष शांति, समृद्धि और उत्तम स्वास्थ्य लेकर आए।',
        'सद्भाव, स्नेह और सफलता से परिपूर्ण उत्सव की हार्दिक कामनाएँ।',
        'यह पावन पर्व आपके जीवन में स्थायी आनंद और गौरव प्रदान करे।',
      ],
    },
  },
  closings: {
    heartfelt: [
      'मेरी क्रिसमस और नववर्ष की हार्दिक शुभकामनाएँ!',
      'ढेर सारा प्यार और सुनहरी दुआएँ सदा आपके साथ।',
      'आपका त्योहार खुशियों और उजाले से भरा रहे!',
      'स्नेह, शांति और मुस्कान से सजे आपका हर दिन।',
      'क्रिसमस की ढेरों बधाइयाँ!',
    ],
    funny: [
      'मेरी क्रिसमस — मेरे लिए एक केक पीस बचाकर रखना!',
      'खूब खाओ, खूब हँसो और मस्त क्रिसमस मनाओ!',
      'जिंगल बेल्स बजते रहें और पार्टी चलती रहे!',
      'कोज़ी वाइब्स और फुल धमाल के साथ मेरी क्रिसमस!',
    ],
    poetic: [
      'शुभ क्रिसमस — खुशियों का यह सुनहरा सिलसिला सदा बना रहे।',
      'सितारों सी चमक और दुआओं की छाँव आपके साथ रहे।',
      'मेरी क्रिसमस — आपकी हर शाम रोशनी और सुकून से सजे।',
      'नववर्ष आपके लिए नई उम्मीदों की कविता लिखे।',
    ],
    formal: [
      'क्रिसमस एवं नववर्ष की सादर शुभकामनाएँ।',
      'आपके सुखद, स्वस्थ एवं समृद्ध भविष्य की मंगल कामना।',
      'हार्दिक अभिनंदन एवं सद्भावनापूर्ण अभिवादन।',
      'यह पर्व आपके लिए अत्यंत शुभ और आनंददायी हो।',
    ],
  },
};

function createCompactLanguageBank(config: {
  openings: Record<WishStyleKey, OpeningVariant[]>;
  imagery: Record<WishStyleKey, string[]>;
  relBlessings: Record<RelationshipKey, string[]>;
  funnyBonus: string[];
  poeticBonus: string[];
  formalBonus: string[];
  closings: Record<WishStyleKey, string[]>;
  joiner?: string;
}): LanguagePhraseBank {
  const buildForRel = (rel: RelationshipKey): Record<WishStyleKey, string[]> => ({
    heartfelt: config.relBlessings[rel],
    funny: [...config.funnyBonus, ...config.relBlessings[rel].slice(0, 2)],
    poetic: [...config.poeticBonus, ...config.relBlessings[rel].slice(0, 2)],
    formal: [...config.formalBonus, ...config.relBlessings[rel].slice(0, 2)],
  });

  return {
    openings: config.openings,
    imagery: config.imagery,
    blessings: {
      parents: buildForRel('parents'),
      bestFriend: buildForRel('bestFriend'),
      partner: buildForRel('partner'),
      colleague: buildForRel('colleague'),
      kids: buildForRel('kids'),
      general: buildForRel('general'),
    },
    closings: config.closings,
    joiner: config.joiner,
  };
}

const ES_BANK = createCompactLanguageBank({
  openings: {
    heartfelt: [
      { withName: '{name}, que esta Navidad te abrace con calidez', withoutName: 'Que esta Navidad te abrace con calidez' },
      { withName: 'Enviándote todo mi cariño esta Navidad, {name},', withoutName: 'Enviándote todo mi cariño esta Navidad,' },
      { withName: 'Te deseo una Navidad luminosa y serena, {name},', withoutName: 'Te deseo una Navidad luminosa y serena,' },
      { withName: 'Pensando en ti con gratitud en estas fiestas, {name},', withoutName: 'Pensando en ti con gratitud en estas fiestas,' },
    ],
    funny: [
      { withName: '{name}, Papá Noel revisó su lista dos veces y ¡aún así aprobaste!', withoutName: 'Papá Noel revisó su lista dos veces y ¡aún así aprobaste!' },
      { withName: '¡Feliz Navidad, {name}! Las calorías de diciembre no cuentan', withoutName: '¡Feliz Navidad! Las calorías de diciembre no cuentan' },
      { withName: 'Oye {name}, ya tienes excusa oficial para repetir postre sin culpa', withoutName: 'Ya tienes excusa oficial para repetir postre sin culpa' },
      { withName: '{name}, que tus regalos sean geniales y tus siestas legendarias', withoutName: 'Que tus regalos sean geniales y tus siestas legendarias' },
    ],
    poetic: [
      { withName: 'Bajo el brillo plateado de las estrellas de diciembre, {name},', withoutName: 'Bajo el brillo plateado de las estrellas de diciembre,' },
      { withName: 'Como faroles dorados sobre la nieve silenciosa, {name},', withoutName: 'Como faroles dorados sobre la nieve silenciosa,' },
      { withName: 'Donde la luz de las velas susurra antiguos villancicos, {name},', withoutName: 'Donde la luz de las velas susurra antiguos villancicos,' },
      { withName: 'En la calma luminosa de esta noche de invierno, {name},', withoutName: 'En la calma luminosa de esta noche de invierno,' },
    ],
    formal: [
      { withName: 'Recibe mis más sinceros deseos navideños, {name},', withoutName: 'Recibe mis más sinceros deseos navideños,' },
      { withName: 'Con profunda estima en estas fiestas, {name},', withoutName: 'Con profunda estima en estas fiestas,' },
      { withName: 'Te deseamos unas fiestas distinguidas y apacibles, {name},', withoutName: 'Te deseamos unas fiestas distinguidas y apacibles,' },
      { withName: 'Extendemos nuestros mejores saludos de temporada, {name},', withoutName: 'Extendemos nuestros mejores saludos de temporada,' },
    ],
  },
  imagery: {
    heartfelt: [
      'mientras las luces y el aroma a canela llenan cada rincón.',
      'entre risas junto al fuego, chocolate caliente y paz.',
      'con cada estrella brillando especialmente para ti.',
      'envuelto en recuerdos entrañables y armonía invernal.',
    ],
    funny: [
      'mientras las luces del árbol se enredan solas otra vez.',
      'con suficiente turrón y chocolate para sobrevivir al invierno.',
      'antes de que los renos se coman las mejores galletas.',
      'disfrutando villancicos y suéteres festivos sin remordimientos.',
    ],
    poetic: [
      'que cada copo de nieve traiga un verso de esperanza a tu puerta.',
      'que el resplandor dorado del invierno ilumine cada sueño.',
      'que la melodía serena de la noche abrace tu corazón.',
      'que la magia de las estrellas acompañe todos tus amaneceres.',
    ],
    formal: [
      'al concluir un año significativo con gratitud y serenidad.',
      'celebrando las nobles tradiciones de paz y buena voluntad.',
      'mirando hacia un nuevo año lleno de horizonte y claridad.',
      'en el espíritu de armonía y distinguida celebración.',
    ],
  },
  relBlessings: {
    parents: [
      'Gracias por ser el refugio de amor que hace mágica cada Navidad.',
      'Vuestro cariño y ejemplo siguen siendo mi mayor regalo cada año.',
      'Que la vida os devuelva multiplicada toda la alegría que nos brindáis.',
      'Os deseo salud radiante, descanso merecido y sobremesas llenas de risa.',
    ],
    bestFriend: [
      'La vida brilla el doble teniendo una amistad tan leal como la tuya.',
      'Brindemos por otro año inolvidable de aventuras, confidencias y risas.',
      'Gracias por convertir cada momento sencillo en un recuerdo dorado.',
      'Que el nuevo año te regale sueños cumplidos y viajes increíbles.',
    ],
    partner: [
      'Cada noche de invierno se vuelve mágica simplemente por tenerte a mi lado.',
      'Eres mi hogar favorito, mi paz y mi deseo navideño hecho realidad.',
      'Brindo por mil mañanas acogedoras y una vida entera de Navidades juntos.',
      'Tu amor ilumina mi mundo más que mil árboles encendidos.',
    ],
    colleague: [
      'Ha sido un placer compartir proyectos y logros contigo durante todo este año.',
      'Que disfrutes un descanso reparador rodeado de tus seres queridos.',
      'Agradezco tu profesionalismo, compañerismo y energía positiva diaria.',
      'Te deseo éxitos renovados y metas inspiradoras en el Año Nuevo.',
    ],
    kids: [
      '¡Que el trineo de Santa te traiga sorpresas increíbles y risas sin fin!',
      'Sigue soñando en grande y llenando la casa con tu magia y alegría.',
      '¡Que tu mañana de Navidad explote de juegos, abrazos y chocolate!',
      'Cada estrella del cielo brilla esta noche celebrando tu gran corazón.',
    ],
    general: [
      'Que tu hogar se colme de salud, unión, risas y momentos inolvidables.',
      'Que la paz y la esperanza iluminen cada día del año que comienza.',
      'Que cada anhelo de tu corazón encuentre su camino más luminoso.',
      'Deseo que estas fiestas te regalen calma, amor y mucha prosperidad.',
    ],
  },
  funnyBonus: [
    'Que tu bandeja de entrada quede en silencio total hasta enero.',
    'Prometo no juzgar cuántos polvorones desaparezcan esta noche.',
    'Que todos tus regalos te queden perfectos y sin ticket de cambio.',
    '¡A disfrutar las fiestas al máximo nivel de manta y sofá!',
  ],
  poeticBonus: [
    'Que la luz del hogar guarde tu espíritu en eterna calma.',
    'Que el cielo decembrino derrame bendiciones de oro sobre tu senda.',
    'Cada vela encendida susurra ventura y dulzura para tus días.',
    'Que la poesía del invierno florezca en cada instante compartido.',
  ],
  formalBonus: [
    'Agradecemos sinceramente su confianza, aprecio y valiosa compañía.',
    'Deseamos prosperidad, bienestar y logros distinguidos en el nuevo ciclo.',
    'Que estas celebraciones renueven el entusiasmo y la armonía familiar.',
    'Con nuestros más cordiales votos de salud y éxito continuo.',
  ],
  closings: {
    heartfelt: ['¡Feliz Navidad y un luminoso Año Nuevo!', 'Un abrazo enorme lleno de cariño.', '¡Que la magia navideña te acompañe siempre!'],
    funny: ['¡Feliz Navidad y guárdame un trozo de postre!', '¡A brillar más que el árbol de Navidad!', '¡Felices fiestas en modo acogedor total!'],
    poetic: ['Que la luz de las estrellas guíe tu Nuevo Año.', 'Feliz Navidad, entre calma y resplandor.', 'Paz, poesía y amaneceres dorados para ti.'],
    formal: ['Felices Fiestas y un próspero Año Nuevo.', 'Reciba nuestros más distinguidos saludos.', 'Con los mejores deseos de paz y éxito.'],
  },
});

const FR_BANK = createCompactLanguageBank({
  openings: {
    heartfelt: [
      { withName: '{name}, que ce Noël t’enveloppe d’une douce chaleur', withoutName: 'Que ce Noël vous enveloppe d’une douce chaleur' },
      { withName: 'Je t’envoie toute mon affection en ce Noël, {name},', withoutName: 'Je vous envoie toute mon affection en ce Noël,' },
      { withName: 'Je te souhaite un Noël paisible et rayonnant, {name},', withoutName: 'Je vous souhaite un Noël paisible et rayonnant,' },
      { withName: 'En pensant à toi avec gratitude en ces fêtes, {name},', withoutName: 'En pensant à vous avec gratitude en ces fêtes,' },
    ],
    funny: [
      { withName: '{name}, le Père Noël a vérifié sa liste deux fois et tu es quand même passé', withoutName: 'Le Père Noël a vérifié sa liste deux fois et c’est passé' },
      { withName: 'Joyeux Noël {name} — les calories de la bûche ne comptent pas en décembre', withoutName: 'Joyeux Noël — les calories de la bûche ne comptent pas en décembre' },
      { withName: 'Coucou {name}, la saison officielle du chocolat chaud sans modération est ouverte', withoutName: 'La saison officielle du chocolat chaud sans modération est ouverte' },
      { withName: '{name}, que tes cadeaux soient superbes et tes siestes royales', withoutName: 'Que vos cadeaux soient superbes et vos siestes royales' },
    ],
    poetic: [
      { withName: 'Sous l’éclat argenté des étoiles de décembre, {name},', withoutName: 'Sous l’éclat argenté des étoiles de décembre,' },
      { withName: 'Telles des lanternes d’or sur la neige silencieuse, {name},', withoutName: 'Telles des lanternes d’or sur la neige silencieuse,' },
      { withName: 'Où la flamme des bougies murmure des chants d’hiver, {name},', withoutName: 'Où la flamme des bougies murmure des chants d’hiver,' },
      { withName: 'Dans la douce féerie d’une nuit de Noël étoilée, {name},', withoutName: 'Dans la douce féerie d’une nuit de Noël étoilée,' },
    ],
    formal: [
      { withName: 'Veuillez recevoir nos vœux les plus chaleureux, {name},', withoutName: 'Veuillez recevoir nos vœux les plus chaleureux,' },
      { withName: 'Avec toute notre estime en cette période festive, {name},', withoutName: 'Avec toute notre estime en cette période festive,' },
      { withName: 'Nous vous souhaitons des fêtes élégantes et sereines, {name},', withoutName: 'Nous vous souhaitons des fêtes élégantes et sereines,' },
      { withName: 'En cette fin d’année empreinte de gratitude, {name},', withoutName: 'En cette fin d’année empreinte de gratitude,' },
    ],
  },
  imagery: {
    heartfelt: [
      'tandis que les guirlandes et la cannelle illuminent la maison.',
      'au rythme des rires au coin du feu et des instants tendres.',
      'alors que chaque étoile brille doucement pour votre bonheur.',
      'entouré de souvenirs précieux et d’une sérénité hivernale.',
    ],
    funny: [
      'pendant que les guirlandes s’emmêlent comme par magie.',
      'avec assez de chocolats pour tenir tout l’hiver.',
      'avant que les rennes ne dévorent tous les sablés.',
      'en mode pull de Noël assumé et plaid ultra-douillet.',
    ],
    poetic: [
      'que chaque flocon dépose un rêve d’or au seuil de votre cœur.',
      'que la clarté d’hiver berce vos nuits d’une paix lumineuse.',
      'que la symphonie des cloches réveille mille merveilles.',
      'que la douceur des bougies prolonge son éclat toute l’année.',
    ],
    formal: [
      'alors que s’achève une année riche en accomplissements.',
      'dans le respect des belles traditions de partage et d’harmonie.',
      'avec l’espérance d’horizons lumineux et inspirants.',
      'en célébrant l’esprit de bienveillance et de sérénité.',
    ],
  },
  relBlessings: {
    parents: [
      'Merci d’être le foyer chaleureux qui rend chaque Noël inoubliable.',
      'Votre amour et votre bienveillance demeurent mon plus beau cadeau.',
      'Que ces fêtes vous offrent repos, santé radieuse et doux moments.',
      'Chaque tradition familiale brille davantage grâce à votre tendresse.',
    ],
    bestFriend: [
      'La vie est tellement plus belle avec une amitié aussi fidèle que la tienne.',
      'À une nouvelle année pleine d’éclats de rire et de belles escapades !',
      'Merci de transformer chaque journée ordinaire en fête lumineuse.',
      'Que tes projets les plus audacieux s’épanouissent dès janvier.',
    ],
    partner: [
      'Chaque soir d’hiver s’enchante dès que je le partage auprès de toi.',
      'Tu es mon refuge, ma joie et mon plus tendre vœu de Noël.',
      'À nos matins doux, nos rires complices et tant de Noëls ensemble.',
      'Ton sourire éclaire mes journées mieux que mille étoiles d’hiver.',
    ],
    colleague: [
      'Ce fut un vrai plaisir de collaborer avec toi tout au long de l’année.',
      'Je te souhaite une pause ressourçante entouré de ceux qui comptent.',
      'Merci pour ton énergie positive, ton sérieux et ton esprit d’équipe.',
      'Que l’année à venir t’apporte de magnifiques réussites.',
    ],
    kids: [
      'Que le traîneau du Père Noël t’apporte mille surprises et rires joyeux !',
      'Continue de rêver grand et d’illuminer la maison de ton sourire.',
      'Que ton matin de Noël déborde de jeux, câlins et chocolat chaud !',
      'Ce soir, l’étoile du Nord scintille spécialement pour toi.',
    ],
    general: [
      'Que votre foyer rayonne de paix, de santé et de joyeux partages.',
      'Que chaque souhait de votre cœur s’illumine en cette belle saison.',
      'Je vous souhaite de merveilleux instants entouré de vos proches.',
      'Que la douceur des fêtes vous accompagne bien au-delà de l’hiver.',
    ],
  },
  funnyBonus: [
    'Que ta boîte mail reste silencieuse jusqu’en janvier !',
    'Promis, on ne compte pas les parts de bûche cette semaine.',
    'Que tous tes cadeaux soient parfaits sans aucun échange nécessaire.',
    'Vive les siestes festives et zéro vaisselle au programme !',
  ],
  poeticBonus: [
    'Que la magie d’hiver tisse un chemin de lumière devant vos pas.',
    'Que votre cœur demeure un jardin de paix sous la neige étoilée.',
    'Chaque lueur d’or murmure espérance et beauté pour demain.',
    'Que la poésie de Noël enchante chacun de vos lendemains.',
  ],
  formalBonus: [
    'Nous vous remercions sincèrement pour votre précieuse collaboration.',
    'Nous formons des vœux de santé, de prospérité et d’accomplissement.',
    'Que cette trêve hivernale vous soit douce et particulièrement inspirante.',
    'Recevez l’expression de nos salutations les plus distinguées.',
  ],
  closings: {
    heartfelt: ['Joyeux Noël et merveilleuse Année !', 'Avec toute ma tendresse en ces fêtes.', 'Doux Noël rempli de lumière et d’amour.'],
    funny: ['Joyeux Noël — garde-moi une part de bûche !', 'Profite à fond de la magie et des gourmandises !', 'Très joyeuses fêtes en mode cocooning !'],
    poetic: ['Que la clarté des étoiles veille sur votre année.', 'Joyeux Noël, tout en grâce et en lumière.', 'Paix, rêve et aurores dorées pour vous.'],
    formal: ['Joyeux Noël et excellente Année à venir.', 'Meilleurs vœux de paix et de réussite.', 'Avec nos plus chaleureuses salutations festives.'],
  },
});

const DE_BANK = createCompactLanguageBank({
  openings: {
    heartfelt: [
      { withName: '{name}, möge dieses Weihnachtsfest dich in Wärme hüllen', withoutName: 'Möge dieses Weihnachtsfest dich in Wärme hüllen' },
      { withName: 'Ich sende dir die herzlichsten Weihnachtsgrüße, {name},', withoutName: 'Ich sende dir die herzlichsten Weihnachtsgrüße,' },
      { withName: 'Frohe und friedvolle Weihnachten für dich, {name},', withoutName: 'Frohe und friedvolle Weihnachten,' },
      { withName: 'In liebevoller Dankbarkeit zu Weihnachten, {name},', withoutName: 'In liebevoller Dankbarkeit zu Weihnachten,' },
    ],
    funny: [
      { withName: '{name}, der Weihnachtsmann hat zweimal geprüft — du bist noch auf der braven Liste', withoutName: 'Der Weihnachtsmann hat zweimal geprüft — du bist noch auf der braven Liste' },
      { withName: 'Frohe Weihnachten, {name} — Plätzchenkalorien zählen erst wieder im Januar', withoutName: 'Frohe Weihnachten — Plätzchenkalorien zählen erst wieder im Januar' },
      { withName: 'Hey {name}, offizieller Startschuss für schuldfreies Schlemmen und Kuscheln', withoutName: 'Offizieller Startschuss für schuldfreies Schlemmen und Kuscheln' },
      { withName: '{name}, mögen deine Geschenke riesig und deine Feiertags-Nickerchen legendär sein', withoutName: 'Mögen deine Geschenke riesig und deine Feiertags-Nickerchen legendär sein' },
    ],
    poetic: [
      { withName: 'Unter dem silbernen Glanz winterlicher Sterne, {name},', withoutName: 'Unter dem silbernen Glanz winterlicher Sterne,' },
      { withName: 'Wie warme Laternen im stillen Dezember-Schnee, {name},', withoutName: 'Wie warme Laternen im stillen Dezember-Schnee,' },
      { withName: 'Wo Kerzenschein sanft auf gefrorenen Scheiben tanzt, {name},', withoutName: 'Wo Kerzenschein sanft auf gefrorenen Scheiben tanzt,' },
      { withName: 'Im leisen Zauber der Heiligen Nacht, {name},', withoutName: 'Im leisen Zauber der Heiligen Nacht,' },
    ],
    formal: [
      { withName: 'Wir übermitteln Ihnen unsere herzlichsten Festtagsgrüße, {name},', withoutName: 'Wir übermitteln Ihnen unsere herzlichsten Festtagsgrüße,' },
      { withName: 'Mit großer Wertschätzung zur Weihnachtszeit, {name},', withoutName: 'Mit großer Wertschätzung zur Weihnachtszeit,' },
      { withName: 'Wir wünschen Ihnen ruhige und glanzvolle Feiertage, {name},', withoutName: 'Wir wünschen Ihnen ruhige und glanzvolle Feiertage,' },
      { withName: 'Zum besinnlichen Jahresausklang senden wir beste Grüße, {name},', withoutName: 'Zum besinnlichen Jahresausklang senden wir beste Grüße,' },
    ],
  },
  imagery: {
    heartfelt: [
      'während Lichterglanz und Zimtduft jeden Raum verzaubern.',
      'bei Lachen am Kamin, heißem Kakao und leisem Schneefall.',
      'wenn jeder Stern am Winterhimmel freundlich für dich strahlt.',
      'umgeben von Geborgenheit und kostbaren Erinnerungen.',
    ],
    funny: [
      'während sich die Lichterkette wieder wie von Geisterhand verknotet.',
      'mit genügend Lebkuchen, um jeden Schneesturm zu überstehen.',
      'bevor die Rentiere alle guten Kekse wegschnappen.',
      'bei Weihnachtsliedern in Dauerschleife und maximalem Gemütlichkeitsfaktor.',
    ],
    poetic: [
      'möge jede Schneeflocke einen goldenen Wunsch an deine Tür tragen.',
      'möge der stille Glanz der Weihnacht dein Herz sanft erhellen.',
      'lass den Winterzauber alle Sorgen in Frieden verwandeln.',
      'möge himmlische Ruhe über all deinen Wegen leuchten.',
    ],
    formal: [
      'während ein ereignisreiches Jahr dankbar zu Ende geht.',
      'im Zeichen geschätzter Traditionen und festlicher Harmonie.',
      'mit Zuversicht und klarem Blick auf das kommende Jahr.',
      'in der Atmosphäre von Ruhe, Würde und Wertschätzung.',
    ],
  },
  relBlessings: {
    parents: [
      'Danke, dass ihr mit eurer Liebe jedes Weihnachten zu einem echten Zuhause macht.',
      'Eure Fürsorge und Herzenswärme bleiben mein größtes Geschenk.',
      'Mögen euch Gesundheit, Ruhe und viel Freude im neuen Jahr begleiten.',
      'Jede Familientradition leuchtet heller dank eurer Hingabe.',
    ],
    bestFriend: [
      'Das Leben ist doppelt so schön mit einem so treuen Freund an meiner Seite.',
      'Auf ein weiteres unvergessliches Jahr voller Lachen und Abenteuer!',
      'Danke, dass du selbst graue Tage in kleine Feste verwandelst.',
      'Möge das neue Jahr all deine kühnsten Wünsche wahr machen.',
    ],
    partner: [
      'Jeder Winterabend wird magisch, sobald ich ihn mit dir teile.',
      'Du bist mein Lieblingsort, mein Halt und mein schönstes Weihnachtsgeschenk.',
      'Auf gemütliche Morgenstunden und unzählige Weihnachten Hand in Hand.',
      'Deine Liebe lässt selbst den kältesten Dezember golden strahlen.',
    ],
    colleague: [
      'Vielen Dank für die großartige Zusammenarbeit und deinen Teamgeist in diesem Jahr.',
      'Ich wünsche dir erholsame Feiertage im Kreise deiner Liebsten.',
      'Möge die Weihnachtspause frische Energie und Inspiration schenken.',
      'Auf spannende Projekte und gemeinsame Erfolge im neuen Jahr!',
    ],
    kids: [
      'Möge der Weihnachtsschlitten dir riesige Überraschungen und viel Spaß bringen!',
      'Träume weiter groß und erfülle jeden Raum mit deinem strahlenden Lachen.',
      'Viel Spaß beim Geschenke-Auspacken, Spielen und Kakao-Schlürfen!',
      'Heute Nacht funkelt der hellste Weihnachtsstern ganz besonders für dich.',
    ],
    general: [
      'Möge dein Zuhause voller Frieden, Lachen und schöner Momente sein.',
      'Ich wünsche dir Gesundheit, Zuversicht und Licht für jeden neuen Tag.',
      'Möge jeder Herzenswunsch in dieser festlichen Zeit Erfüllung finden.',
      'Genieße unbeschwerte Stunden voller Harmonie und Herzenswärme.',
    ],
  },
  funnyBonus: [
    'Möge dein Postfach bis Januar wie durch ein Wunder still bleiben.',
    'Gönn dir das größte Stück Stollen — es ist schließlich Tradition!',
    'Mögen alle Geschenke perfekt passen und niemand Socken verschenken.',
    'Zeit für Jogginghose, Plätzchenteller und perfekte Feiertags-Faulheit!',
  ],
  poeticBonus: [
    'Wie ewiges Tannengrün möge Hoffnung deinen Winter begleiten.',
    'Möge Kerzenlicht deine Träume in sanftes Gold tauchen.',
    'Jeder Glockenklang flüstere dir Frieden und Zuversicht zu.',
    'Möge der Zauber dieser Tage das ganze Jahr in dir nachklingen.',
  ],
  formalBonus: [
    'Für das entgegengebrachte Vertrauen bedanken wir uns sehr herzlich.',
    'Wir wünschen Ihnen Gesundheit, Erfolg und wohlverdiente Erholung.',
    'Möge das neue Jahr reich an glücklichen Fügungen und Fortschritt sein.',
    'Mit aufrichtiger Anerkennung und besten Wünschen für die Zukunft.',
  ],
  closings: {
    heartfelt: ['Frohe Weihnachten und ein wunderbares neues Jahr!', 'Fühl dich herzlich umarmt in dieser schönen Zeit.', 'Alles Liebe und viel Licht für die Feiertage!'],
    funny: ['Frohe Weihnachten — heb mir ein Plätzchen auf!', 'Bleib fröhlich, satt und herrlich entspannt!', 'Genieße die gemütlichste Zeit des Jahres!'],
    poetic: ['Möge Sternenglanz dein neues Jahr behüten.', 'Frohe Weihnachten in Stille und Glanz.', 'Frieden, Poesie und goldene Morgen für dich.'],
    formal: ['Frohe Festtage und ein erfolgreiches neues Jahr.', 'Mit den besten Empfehlungen zur Weihnachtszeit.', 'Herzliche Grüße und beste Wünsche für das neue Jahr.'],
  },
});

const PT_BANK = createCompactLanguageBank({
  openings: {
    heartfelt: [
      { withName: '{name}, que este Natal abrace você com muito aconchego', withoutName: 'Que este Natal abrace você com muito aconchego' },
      { withName: 'Enviando todo o meu carinho neste Natal, {name},', withoutName: 'Enviando todo o meu carinho neste Natal,' },
      { withName: 'Desejo a você um Natal iluminado e sereno, {name},', withoutName: 'Desejo a você um Natal iluminado e sereno,' },
      { withName: 'Pensando em você com gratidão nestas festas, {name},', withoutName: 'Pensando em você com gratidão nestas festas,' },
    ],
    funny: [
      { withName: '{name}, o Papai Noel checou a lista duas vezes e você ainda passou', withoutName: 'O Papai Noel checou a lista duas vezes e você ainda passou' },
      { withName: 'Feliz Natal, {name} — calorias de rabanada não contam em dezembro', withoutName: 'Feliz Natal — calorias de rabanada não contam em dezembro' },
      { withName: 'Ei {name}, licença oficial liberada para repetir a sobremesa sem culpa', withoutName: 'Licença oficial liberada para repetir a sobremesa sem culpa' },
      { withName: '{name}, que seus presentes sejam incríveis e seus cochilos épicos', withoutName: 'Que seus presentes sejam incríveis e seus cochilos épicos' },
    ],
    poetic: [
      { withName: 'Sob o brilho prateado das estrelas de dezembro, {name},', withoutName: 'Sob o brilho prateado das estrelas de dezembro,' },
      { withName: 'Como lanternas douradas na noite serena de Natal, {name},', withoutName: 'Como lanternas douradas na noite serena de Natal,' },
      { withName: 'Onde a luz das velas sussurra canções de esperança, {name},', withoutName: 'Onde a luz das velas sussurra canções de esperança,' },
      { withName: 'Na doçura silenciosa desta noite encantada, {name},', withoutName: 'Na doçura silenciosa desta noite encantada,' },
    ],
    formal: [
      { withName: 'Receba nossos mais sinceros votos natalinos, {name},', withoutName: 'Receba nossos mais sinceros votos natalinos,' },
      { withName: 'Com elevada estima nesta época festiva, {name},', withoutName: 'Com elevada estima nesta época festiva,' },
      { withName: 'Desejamos festas distintas, tranquilas e memoráveis, {name},', withoutName: 'Desejamos festas distintas, tranquilas e memoráveis,' },
      { withName: 'Estendemos nossas cordiais saudações de fim de ano, {name},', withoutName: 'Estendemos nossas cordiais saudações de fim de ano,' },
    ],
  },
  imagery: {
    heartfelt: [
      'enquanto as luzes e o perfume da ceia enchem a casa de alegria.',
      'entre risadas sinceras, abraços demorados e paz no coração.',
      'com cada estrela cintilando em celebração à sua vida.',
      'cercado por lembranças doces e harmonia verdadeira.',
    ],
    funny: [
      'enquanto o pisca-pisca decide dar nó sozinho de novo.',
      'com panetone suficiente para encarar qualquer maratona de filmes.',
      'antes que as renas devorem todos os biscoitos da mesa.',
      'curtindo música natalina e máximo conforto no sofá.',
    ],
    poetic: [
      'que cada brisa noturna traga um verso de paz à sua porta.',
      'que o ouro suave do Natal ilumine todos os seus sonhos.',
      'que a melodia dos sinos envolva sua alma em serenidade.',
      'que a luz desta noite floresça em cada amanhecer do novo ano.',
    ],
    formal: [
      'ao encerrar um ciclo produtivo com gratidão e equilíbrio.',
      'celebrando tradições de respeito, união e boa vontade.',
      'olhando para o próximo ano com otimismo e clareza.',
      'no espírito de elegância, paz e realização compartilhada.',
    ],
  },
  relBlessings: {
    parents: [
      'Obrigado por serem o porto seguro que torna todo Natal tão especial.',
      'O amor e o exemplo de vocês seguem sendo meu maior presente.',
      'Que a vida retribua em dobro toda a dedicação e carinho que oferecem.',
      'Desejo saúde plena, descanso merecido e muita alegria à mesa.',
    ],
    bestFriend: [
      'A vida fica mil vezes melhor com uma amizade tão verdadeira quanto a sua.',
      'Brindemos a mais um ano inesquecível de risadas, histórias e parcerias!',
      'Obrigado por transformar dias comuns em celebrações memoráveis.',
      'Que o novo ano realize seus maiores projetos e sonhos.',
    ],
    partner: [
      'Cada noite festiva se torna mágica simplesmente por estar ao seu lado.',
      'Você é meu lar favorito, minha calma e meu pedido de Natal realizado.',
      'Que venham infinitos amanheceres aconchegantes e muitos Natais juntos.',
      'Seu amor ilumina meus dias muito mais do que mil luzes natalinas.',
    ],
    colleague: [
      'Foi um prazer dividir conquistas e aprendizados com você durante este ano.',
      'Desejo um recesso revigorante junto às pessoas que você mais ama.',
      'Muito obrigado pela parceria, dedicação e energia positiva de sempre.',
      'Que o Ano Novo traga projetos brilhantes e grandes realizações.',
    ],
    kids: [
      'Que o trenó do Papai Noel traga surpresas incríveis e muita diversão!',
      'Continue sonhando alto e espalhando seu sorriso mágico por onde passa.',
      'Que sua manhã de Natal seja repleta de brincadeiras e abraços!',
      'Hoje a estrela mais brilhante do céu pisca especialmente para você.',
    ],
    general: [
      'Que seu lar transborde saúde, paz, risos e momentos inesquecíveis.',
      'Que a esperança e a alegria renovem suas forças para o ano que chega.',
      'Que cada desejo guardado no coração encontre luz e realização.',
      'Desejo dias serenos, prósperos e repletos de boas companhias.',
    ],
  },
  funnyBonus: [
    'Que sua caixa de e-mails fique em silêncio absoluto até janeiro.',
    'Prometo não perguntar se tem uva-passa no arroz este ano!',
    'Que todos os presentes sirvam certinho sem precisar trocar.',
    'Aproveite as festas no modo relax total e prato cheio!',
  ],
  poeticBonus: [
    'Que o brilho das velas guarde seu coração em doce calma.',
    'Que o céu de dezembro derrame bênçãos douradas em seu caminho.',
    'Cada estrela acesa anuncia beleza, coragem e novos começos.',
    'Que a poesia do Natal permaneça viva em cada dia do ano.',
  ],
  formalBonus: [
    'Agradecemos sinceramente pela confiança e valiosa parceria.',
    'Desejamos saúde, prosperidade e contínuo sucesso em sua jornada.',
    'Que este período festivo proporcione merecida renovação e paz.',
    'Com nossos mais respeitosos votos de realização e harmonia.',
  ],
  closings: {
    heartfelt: ['Feliz Natal e um Ano Novo radiante!', 'Um abraço apertado cheio de carinho.', 'Que a magia do Natal brilhe sempre em você!'],
    funny: ['Feliz Natal — guarda um pedaço de panetone pra mim!', 'Boas festas com muita risada e sobremesa!', 'Aproveite cada minuto de folga e alegria!'],
    poetic: ['Que a luz das estrelas guie o seu Ano Novo.', 'Feliz Natal, entre serenidade e encanto.', 'Paz, poesia e lindos amanheceres para você.'],
    formal: ['Boas Festas e um próspero Ano Novo.', 'Receba nossas mais cordiais saudações.', 'Com os melhores votos de paz e êxito.'],
  },
});

const AR_BANK = createCompactLanguageBank({
  openings: {
    heartfelt: [
      { withName: 'يا {name}، أتمنى أن يغمرك عيد الميلاد بالدفء والسكينة', withoutName: 'أتمنى أن يغمرك عيد الميلاد بالدفء والسكينة' },
      { withName: 'أرسل لك أصدق المحبة في هذا العيد، يا {name}،', withoutName: 'أرسل لك أصدق المحبة في هذا العيد،' },
      { withName: 'عيد ميلاد مجيد مليء بالفرح والنور لك يا {name}،', withoutName: 'عيد ميلاد مجيد مليء بالفرح والنور،' },
      { withName: 'بكل امتنان وود أهديك أجمل التمنيات يا {name}،', withoutName: 'بكل امتنان وود أهديك أجمل التمنيات،' },
    ],
    funny: [
      { withName: 'يا {name}، راجع سانتا القائمة مرتين وما زلت ضمن الطيبين!', withoutName: 'راجع سانتا القائمة مرتين وما زلت ضمن الطيبين!' },
      { withName: 'عيد ميلاد سعيد يا {name} — سعرات الحلوى لا تُحسب في ديسمبر!', withoutName: 'عيد ميلاد سعيد — سعرات الحلوى لا تُحسب في ديسمبر!' },
      { withName: 'يا {name}، هذا إعلان رسمي للاستمتاع بالكاكاو الساخن بلا قيود', withoutName: 'هذا إعلان رسمي للاستمتاع بالكاكاو الساخن بلا قيود' },
      { withName: 'أتمنى لك هدايا رائعة وقيلولات دافئة بلا إزعاج يا {name}،', withoutName: 'أتمنى لك هدايا رائعة وقيلولات دافئة بلا إزعاج،' },
    ],
    poetic: [
      { withName: 'تحت بريق النجوم الفضية في ليالي ديسمبر الهادئة يا {name}،', withoutName: 'تحت بريق النجوم الفضية في ليالي ديسمبر الهادئة،' },
      { withName: 'كقناديل الذهب المضيئة فوق ثلج الشتاء الصافي يا {name}،', withoutName: 'كقناديل الذهب المضيئة فوق ثلج الشتاء الصافي،' },
      { withName: 'حيث يهمس ضوء الشموع بأعذب ألحان السلام يا {name}،', withoutName: 'حيث يهمس ضوء الشموع بأعذب ألحان السلام،' },
      { withName: 'في سحر هذه الليلة الشتوية المتلألئة يا {name}،', withoutName: 'في سحر هذه الليلة الشتوية المتلألئة،' },
    ],
    formal: [
      { withName: 'يسعدني أن أرفع إليكم أصدق التهاني بمناسبة العيد، {name}،', withoutName: 'يسعدني أن أرفع إليكم أصدق التهاني بمناسبة العيد،' },
      { withName: 'مع خالص التقدير والاحترام في هذا الموسم المبارك، {name}،', withoutName: 'مع خالص التقدير والاحترام في هذا الموسم المبارك،' },
      { withName: 'نتمنى لكم أعياداً سعيدة وهادئة، {name}،', withoutName: 'نتمنى لكم أعياداً سعيدة وهادئة،' },
      { withName: 'أطيب التحيات الموسمية بمناسبة عيد الميلاد، {name}،', withoutName: 'أطيب التحيات الموسمية بمناسبة عيد الميلاد،' },
    ],
  },
  imagery: {
    heartfelt: [
      'حيث تملأ الأضواء المتلألئة والدفء كل زاوية في المنزل.',
      'بين ضحكات الأحبة ورائحة القرفة والشوكولاتة الساخنة.',
      'ومع كل نجمة تضيء السماء بأمل جديد وطمأنينة.',
      'محاطاً بالذكريات الجميلة واللحظات الدافئة.',
    ],
    funny: [
      'قبل أن تلتهم الرنة كل البسكويت اللذيذ في المطبخ.',
      'مع كمية كافية من الحلوى والضحك لتدفئة الشتاء كله.',
      'بينما تتشابك أضواء الزينة وحدها كالعادة!',
      'مع أجمل الأغاني الاحتفالية وأدفأ بطانية في البيت.',
    ],
    poetic: [
      'لعل كل ندفة ثلج تحمل قصيدة أمل وسلام إلى بابك.',
      'ليتألق نور الشتاء الذهبي في أعماق قلبك طوال العام.',
      'لتنسج الأجراس الساحرة لحن طمأنينة يرافق أيامك.',
      'وليشرق فجر عامك الجديد بالجمال والسكينة.',
    ],
    formal: [
      'في ختام عام حافل بالعطاء والتقدير المتبادل.',
      'احتفاءً بقيم المحبة والسلام والتآخي الإنساني.',
      'متطلعين إلى عام جديد يزخر بالإنجاز والازدهار.',
      'بأجواء تسودها الأناقة والطمأنينة والود.',
    ],
  },
  relBlessings: {
    parents: [
      'شكراً لكما لأنكما الدفء الذي يجعل كل عيد ميلاد أجمل وأغلى.',
      'محبتكما ودعاؤكما هما أعظم هدية في حياتي كل عام.',
      'أدام الله عليكما الصحة والعافية والابتسامة الدائمة.',
      'كل ذكرى عائلية جميلة تستمد نورها من عطائكما الكريم.',
    ],
    bestFriend: [
      'الحياة أجمل بكثير بوجود صديق وفي ومخلص مثلك بجانبي.',
      'إلى عام جديد مليء بالمغامرات والضحكات التي لا تُنسى!',
      'شكراً لأنك تحوّل الأيام العادية إلى احتفالات مبهجة.',
      'أتمنى أن يحقق العام القادم كل أحلامك الكبيرة.',
    ],
    partner: [
      'كل أمسية شتوية تصبح ساحرة لمجرد أنني أشاركها معك.',
      'أنت وطني الدافئ وأجمل أمنية تحققت لي في هذا العيد.',
      'إلى ليالٍ دافئة وذكريات حب تتجدد معنا كل شتاء.',
      'نور محبتك يضيء عالمي أكثر من ألف شجرة مضاءة.',
    ],
    colleague: [
      'كان من دواعي سروري العمل معك ومشاركة النجاحات طوال العام.',
      'أتمنى لك عطلة مريحة وممتعة برفقة عائلتك وأحبائك.',
      'شكراً لتعاونك الدائم وروحك الإيجابية الملهمة.',
      'أتمنى لك مزيداً من التألق والتوفيق في العام الجديد.',
    ],
    kids: [
      'أتمنى أن تحمل زلاجة سانتا لك أجمل الهدايا والمفاجآت الممتعة!',
      'استمر في الحلم والابتسام ونشر البهجة في كل مكان.',
      'أتمنى لك صباح عيد مليئاً بالألعاب والضحك والكاكاو اللذيذ!',
      'الليلة تلمع أجمل نجمة في السماء احتفالاً بقلبك اللطيف.',
    ],
    general: [
      'أتمنى أن يمتلئ منزلكم بالسلام والصحة والبهجة الدائمة.',
      'لتتحقق كل أمنية جميلة في قلوبكم مع بداية العام الجديد.',
      'أطيب التمنيات بأيام مشرقة وأوقات لا تُنسى مع الأحبة.',
      'دامت السعادة والبركة رفيقة دروبكم في كل فصل.',
    ],
  },
  funnyBonus: [
    'أتمنى أن يبقى بريدك الإلكتروني صامتاً تماماً حتى يناير!',
    'استمتع بأكبر قطعة كعك دون أي شعور بالذنب اليوم.',
    'أتمنى أن تعجبك كل الهدايا دون الحاجة لاستبدال أي منها!',
    'وقت الراحة التامة والضحك المتواصل مع الأحبة!',
  ],
  poeticBonus: [
    'لتبقى أنوار المحبة متقدة في قلبك كنجوم السماء.',
    'عسى أن يزهر الشتاء في أيامك بالسلام والعذوبة.',
    'كل شمعة تضيء الليلة تهمس لك بالفرح والتفاؤل.',
    'ليرافقك سحر هذه الليالي الجميلة طوال العام.',
  ],
  formalBonus: [
    'نثمّن عالياً تعاونكم الكريم وثقتكم الغالية طوال العام.',
    'نتمنى لكم دوام الصحة والنجاح والازدهار المستمر.',
    'أطيب الأماني بعطلة هانئة وعام قادم حافل بالإنجازات.',
    'مع فائق الاحترام وأسمى آيات التقدير.',
  ],
  closings: {
    heartfelt: ['عيد ميلاد مجيد وعام جديد مشرق!', 'مع أصدق المحبة وأطيب الدعوات دائماً.', 'كل عام وأنتم بخير وسلام ونور.'],
    funny: ['عيد سعيد — ولا تنسَ أن تحفظ لي قطعة حلوى!', 'أجمل الأوقات المليئة بالضحك والدفء!', 'عطلة رائعة ومريحة بلا أي مهام!'],
    poetic: ['لتحرس النجوم عامك القادم بالسلام.', 'عيد مجيد يفيض بالسكينة والضياء.', 'سلام وشعر وأيام ذهبية بانتظارك.'],
    formal: ['أطيب التمنيات بعيد مجيد وعام جديد سعيد.', 'تقبلوا خالص التحيات والتقدير.', 'مع أسمى أماني السلام والازدهار.'],
  },
});

const ZH_BANK = createCompactLanguageBank({
  openings: {
    heartfelt: [
      { withName: '{name}，愿这个圣诞节将最温暖的祝福送给你', withoutName: '愿这个圣诞节将最温暖的祝福送给你' },
      { withName: '在这温馨的冬夜里，想对你说声圣诞快乐，{name}，', withoutName: '在这温馨的冬夜里，送上最真挚的圣诞祝福，' },
      { withName: '祝你拥有一个安宁而闪亮的圣诞节，{name}，', withoutName: '祝你拥有一个安宁而闪亮的圣诞节，' },
      { withName: '怀着满满的感恩与牵挂，祝你圣诞快乐，{name}，', withoutName: '怀着满满的感恩与牵挂，祝你圣诞快乐，' },
    ],
    funny: [
      { withName: '{name}，圣诞老人核对了两遍名单，你居然稳稳过关了', withoutName: '圣诞老人核对了两遍名单，你居然稳稳过关了' },
      { withName: '圣诞快乐 {name}——十二月吃蛋糕和热可可统统不算热量', withoutName: '圣诞快乐——十二月吃蛋糕和热可可统统不算热量' },
      { withName: '嗨 {name}，官方宣布这周可以理直气壮地赖床和吃甜点', withoutName: '官方宣布这周可以理直气壮地赖床和吃甜点' },
      { withName: '{name}，愿你的礼物超合心意，假期悠闲到极致', withoutName: '愿你的礼物超合心意，假期悠闲到极致' },
    ],
    poetic: [
      { withName: '在十二月清澈的银色星光下，{name}，', withoutName: '在十二月清澈的银色星光下，' },
      { withName: '宛如冬雪中静静摇曳的金色暖灯，{name}，', withoutName: '宛如冬雪中静静摇曳的金色暖灯，' },
      { withName: '当常青松枝轻吟起冬日恋曲，{name}，', withoutName: '当常青松枝轻吟起冬日恋曲，' },
      { withName: '在炉火微光与霜花轻舞的平安夜里，{name}，', withoutName: '在炉火微光与霜花轻舞的平安夜里，' },
    ],
    formal: [
      { withName: '谨致最诚挚的圣诞问候，{name}，', withoutName: '谨致最诚挚的圣诞问候，' },
      { withName: '值此佳节之际，向您致以深切谢意，{name}，', withoutName: '值此佳节之际，向您致以深切谢意，' },
      { withName: '祝愿您度过一个雅致祥和的圣诞佳节，{name}，', withoutName: '祝愿您度过一个雅致祥和的圣诞佳节，' },
      { withName: '岁末将至，奉上最温馨的节日祝愿，{name}，', withoutName: '岁末将至，奉上最温馨的节日祝愿，' },
    ],
  },
  imagery: {
    heartfelt: [
      '让闪烁的彩灯与肉桂香气盈满家的每个角落。',
      '在欢声笑语、热可可与轻柔雪花中感受惬意。',
      '愿每一盏圣诞微光都为你照亮温柔前路。',
      '伴随悠扬颂歌与挚爱相聚的美好回忆。',
    ],
    funny: [
      '趁驯鹿还没把桌上的曲奇饼干全偷吃光之前。',
      '备足热饮和零食，开启最高级别的冬日宅家模式。',
      '就算彩灯自己打结成艺术品也丝毫不影响好心情。',
      '伴随单曲循环的节日歌单尽情享受拆礼物时刻。',
    ],
    poetic: [
      '愿每一片飘落的雪花都携带着诗意的奇迹飞向你。',
      '愿冬日的静谧与星河的璀璨温柔守护你的梦境。',
      '让金色的烛光将心底所有期许化作明朗星辰。',
      '愿清脆铃音唤醒新岁里每一份美好与从容。',
    ],
    formal: [
      '在圆满告别丰硕一年之际共享佳节喜悦。',
      '承袭温暖传统，铭记每一份珍贵情谊与信任。',
      '以从容与期许迎接充满机遇的新一年。',
      '于祥和典雅的冬日氛围中共享安康顺遂。',
    ],
  },
  relBlessings: {
    parents: [
      '感谢你们无私的爱与守候，让每个圣诞节都充满家的温暖。',
      '你们的健康平安与舒心笑容，是我心中最珍贵的节日礼物。',
      '愿岁月温柔以待，回报你们倾注给家人的每一份深情。',
      '祝愿你们冬日安康、松弛自在、日日欢欣。',
    ],
    bestFriend: [
      '有你这样并肩同行的挚友，平凡的日子也变得闪闪发光。',
      '干杯！敬我们又一年笑泪交织、精彩无限的深厚友谊。',
      '谢谢你总能把寻常时刻变成值得珍藏的快乐回忆。',
      '愿新的一年带给你自由、勇气和所有心之所向。',
    ],
    partner: [
      '只要有你在身边，最寒冷的冬夜也会变成最浪漫的童话。',
      '你是我最温柔的归属，也是我每年不变的圣诞心愿。',
      '愿我们携手走过无数个灯火璀璨的圣诞与温暖晨昏。',
      '你的笑意比万千圣诞星灯更让我心动。',
    ],
    colleague: [
      '感谢这一年来并肩协作、彼此支持的专业与默契。',
      '祝你在假期里彻底放松，与亲友共享悠闲时光。',
      '你的热忱与细致让每一次合作都格外出色。',
      '期待新的一年我们继续携手突破、再创佳绩。',
    ],
    kids: [
      '愿圣诞老人的雪橇装满奇妙玩具和惊喜笑声飞向你！',
      '继续保持好奇心，勇敢追梦，像小星星一样闪耀吧！',
      '祝你的圣诞清晨充满欢呼、拥抱和棉花糖热可可！',
      '今晚天上最亮的那颗星正在悄悄为你眨眼呢！',
    ],
    general: [
      '愿你和家人平安喜乐、万事顺意、常伴欢笑。',
      '愿心底的每一个美好愿望都在冬日里悄然绽放。',
      '祝你收获温暖相伴、好运连连以及明媚新岁。',
      '愿平和与欣喜从此刻延续到新年的每一天。',
    ],
  },
  funnyBonus: [
    '愿你的工作邮箱奇迹般安静，直到新年后再响起！',
    '所有礼物都精准踩中审美，完全不用考虑退换！',
    '记得留出最大的肚子迎接节日大餐和甜品！',
    '烦恼通通清零，只留下满满的好运和快乐！',
  ],
  poeticBonus: [
    '愿温柔灯火长明，照见你眼底清澈的山海与星光。',
    '愿岁暮清欢化作长歌，伴你走过四季芳华。',
    '每一缕暖光都在轻声祝愿你平安顺遂、自在如风。',
    '愿这份冬日诗意化作来年满怀的丰盈与光明。',
  ],
  formalBonus: [
    '衷心感谢您一直以来的鼎力支持与深厚信任。',
    '谨祝您与家人身体安康、事业宏达、阖家幸福。',
    '愿佳节休整为您带来充沛灵感与崭新气象。',
    '敬祝新岁鸿图大展，诸事顺遂圆满。',
  ],
  closings: {
    heartfelt: ['圣诞快乐，新年万事胜意！', '送上最温暖的拥抱与祝福。', '愿平安与奇迹常伴你左右！'],
    funny: ['圣诞快乐——别忘了给我留一块蛋糕！', '吃好玩好睡好，节日快乐翻倍！', '尽情享受最惬意的冬日狂欢吧！'],
    poetic: ['愿星光守护你的崭新一年。', '圣诞安澜，岁岁清欢。', '愿清辉、诗意与温暖常驻心间。'],
    formal: ['顺祝圣诞快乐，新年骏业宏开。', '谨致最诚挚的节日问候。', '恭祝佳节祥和，新岁安康。'],
  },
  joiner: '',
});

const JA_BANK = createCompactLanguageBank({
  openings: {
    heartfelt: [
      { withName: '{name}さんへ、心温まるクリスマスの祝福を贈ります。', withoutName: '心温まるクリスマスの祝福を贈ります。' },
      { withName: '大切な{name}さん、素敵なクリスマスをお過ごしください。', withoutName: '素敵なクリスマスをお過ごしください。' },
      { withName: '感謝の気持ちを込めて、メリークリスマス {name}さん。', withoutName: '感謝の気持ちを込めて、メリークリスマス。' },
      { withName: '{name}さんの冬が優しい光に包まれますように。', withoutName: 'あなたの冬が優しい光に包まれますように。' },
    ],
    funny: [
      { withName: '{name}さん、サンタさんが名簿を二度見したけど無事「良い子」認定でした！', withoutName: 'サンタさんが名簿を二度見したけど無事「良い子」認定でした！' },
      { withName: 'メリークリスマス {name}さん！12月のケーキは実質ゼロカロリーです。', withoutName: 'メリークリスマス！12月のケーキは実質ゼロカロリーです。' },
      { withName: '{name}さん、今週は罪悪感ゼロでのんびり甘やかす公式ホリデーです。', withoutName: '今週は罪悪感ゼロでのんびり甘やかす公式ホリデーです。' },
      { withName: '{name}さん、最高のプレゼントと極上のお昼寝が訪れますように！', withoutName: '最高のプレゼントと極上のお昼寝が訪れますように！' },
    ],
    poetic: [
      { withName: '銀色の星明かりが静かに降る聖夜に、{name}さんへ。', withoutName: '銀色の星明かりが静かに降る聖夜に。' },
      { withName: '冬の雪に灯る黄金のランタンのように、{name}さんへ。', withoutName: '冬の雪に灯る黄金のランタンのように。' },
      { withName: 'キャンドルの炎が優しい調べを奏でる夜に、{name}さんへ。', withoutName: 'キャンドルの炎が優しい調べを奏でる夜に。' },
      { withName: '澄み渡る十二月の夜空のもと、{name}さんへ。', withoutName: '澄み渡る十二月の夜空のもと。' },
    ],
    formal: [
      { withName: '{name}様、謹んでクリスマスのご挨拶を申し上げます。', withoutName: '謹んでクリスマスのご挨拶を申し上げます。' },
      { withName: '日頃の感謝を込め、心より季節のご挨拶を贈ります、{name}様。', withoutName: '日頃の感謝を込め、心より季節のご挨拶を贈ります。' },
      { withName: '{name}様にとって穏やかで実り豊かなホリデーとなりますように。', withoutName: '穏やかで実り豊かなホリデーとなりますように。' },
      { withName: '年の瀬にあたり、温かい祝意をお届けいたします、{name}様。', withoutName: '年の瀬にあたり、温かい祝意をお届けいたします。' },
    ],
  },
  imagery: {
    heartfelt: [
      'きらめくイルミネーションと温かい香りに包まれながら、',
      '暖炉のそばの笑顔とホットココアのぬくもりの中で、',
      '澄んだ冬の星々が優しく見守るこの季節に、',
      '心安らぐ音楽と大切な思い出が重なり合うひとときに、',
    ],
    funny: [
      'トナカイがクッキーを全部食べてしまうその前に、',
      'こたつとお菓子とクリスマスソングをフル装備して、',
      'ツリーの電飾が絡まるハプニングすら笑い飛ばしながら、',
      'ごちそうと笑顔が止まらない最高のホリデー気分で、',
    ],
    poetic: [
      '舞い降りる雪のひとひらごとに優しい奇跡が宿りますように。',
      '聖夜の静けさが心の奥の願いを金色に照らしますように。',
      '響き渡る鐘の音が穏やかな明日へと導いてくれますように。',
      '冬の夜空のきらめきが新しい年までそっと寄り添いますように。',
    ],
    formal: [
      '一年間の歩みに感謝し、晴れやかな節目を迎えられる季節に、',
      '伝統ある祝祭の穏やかな輝きとともに、',
      '来る年への希望と清らかな調和を祈念しつつ、',
      '温かな絆と実り多き日々を寿ぎながら、',
    ],
  },
  relBlessings: {
    parents: [
      'いつも変わらぬ優しさと愛情で支えてくれて本当にありがとう。',
      'お二人の健康と穏やかな笑顔が何よりのクリスマスプレゼントです。',
      'これまでたくさんの幸せをくれた分、心からくつろげる冬になりますように。',
      '家族の温かい思い出はすべてお二人のおかげで輝いています。',
    ],
    bestFriend: [
      'いつでも笑い合える最高の親友がいてくれて本当に幸せだよ。',
      '来年も忘れられない思い出と楽しい冒険をたくさん作ろうね！',
      '何気ない毎日を特別にしてくれる優しさに心からありがとう。',
      'あなたの大きな夢が新しい年にぐんと羽ばたきますように！',
    ],
    partner: [
      '隣にいてくれるだけで、寒い冬の夜も特別な魔法に包まれます。',
      'あなたは私の大切な居場所であり、一番のクリスマスプレゼントです。',
      'これからも穏やかな朝と笑顔あふれるクリスマスを一緒に重ねようね。',
      'あなたの優しさがイルミネーション以上に毎日を輝かせてくれます。',
    ],
    colleague: [
      '一年間の素晴らしいチームワークと温かいサポートに心から感謝します。',
      '休暇中は日頃の疲れをゆっくり癒やし、素敵な時間をお過ごしください。',
      '一緒に乗り越えた挑戦の数々が今年一番の誇りです。',
      '新しい年もさらなるご活躍と充実した日々をお祈りしています。',
    ],
    kids: [
      'サンタさんのそりから素敵なプレゼントとワクワクが届きますように！',
      'これからも元気いっぱいの笑顔で、大きな夢を育てていってね。',
      'クリスマスの朝が楽しい遊びと美味しいお菓子でいっぱいになりますように！',
      '今夜は一番明るいお星さまが君のことを応援しているよ！',
    ],
    general: [
      '笑顔と安らぎ、そしてたくさんの幸運が訪れますように。',
      '心の中のすべての願いが温かな光に満たされますように。',
      '大切な人々と過ごす穏やかで幸せなひとときとなりますように。',
      '健やかで実り豊かな新しい年が幕を開けますようお祈りいたします。',
    ],
  },
  funnyBonus: [
    '年明けまで仕事の通知が奇跡的に静かでありますように！',
    'サンタさんへのリクエストが全部そのまま叶いますように！',
    'ホリデー中は全力でリラックス＆美味しいもの三昧でいきましょう！',
    '笑いが絶えない最高に楽しいクリスマスになりますように！',
  ],
  poeticBonus: [
    '灯るキャンドルのように、温かな希望がいつまでも消えませんように。',
    '冬の静寂があなたの心に美しい彩りと安らぎを運びますように。',
    '聖夜の星の光がこれからのすべての道を優しく照らしますように。',
    '季節の調べが一年中あなたの胸に心地よく響き続けますように。',
  ],
  formalBonus: [
    '本年賜りましたご厚情とご支援に深く御礼申し上げます。',
    '皆様のご健勝とさらなるご発展を心よりお祈り申し上げます。',
    '穏やかな年末年始と輝かしい新年の幕開けをお祝い申し上げます。',
    '変わらぬご繁栄と幸多き一年となりますよう祈念いたします。',
  ],
  closings: {
    heartfelt: ['メリークリスマス、そして素晴らしい新年を！', '愛と感謝を込めて、温かなホリデーを。', '幸せあふれる素敵なクリスマスになりますように。'],
    funny: ['メリークリスマス！ケーキの分も思いきり楽しんでね！', '最高にハッピーでゆるやかな冬休みを！', '笑顔満開のホリデーを過ごしてね！'],
    poetic: ['星明かりがあなたの新しい年を優しく守りますように。', '静謐で光り輝くメリークリスマスを。', '穏やかな光と詩情あふれる新年をお迎えください。'],
    formal: ['どうぞ良いクリスマスと輝かしい新年をお迎えください。', '心よりご多幸をお祈り申し上げます。', '末筆ながら皆様のご健康を祈念いたします。'],
  },
  joiner: '',
});

const RU_BANK = createCompactLanguageBank({
  openings: {
    heartfelt: [
      { withName: '{name}, пусть это Рождество окутает тебя теплом', withoutName: 'Пусть это Рождество окутает вас теплом' },
      { withName: 'От всего сердца поздравляю с Рождеством, {name},', withoutName: 'От всего сердца поздравляю с Рождеством,' },
      { withName: 'Желаю светлого и уютного Рождества, {name},', withoutName: 'Желаю светлого и уютного Рождества,' },
      { withName: 'С теплом и благодарностью в этот праздник, {name},', withoutName: 'С теплом и благодарностью в этот праздник,' },
    ],
    funny: [
      { withName: '{name}, Санта дважды проверил список — и ты всё-таки прошёл!', withoutName: 'Санта дважды проверил список — и всё-таки зачёт!' },
      { withName: 'С Рождеством, {name}! В декабре калории от сладостей официально не считаются', withoutName: 'С Рождеством! В декабре калории от сладостей официально не считаются' },
      { withName: 'Привет, {name}! Официальный повод завернуться в плед и никуда не спешить', withoutName: 'Официальный повод завернуться в плед и никуда не спешить' },
      { withName: '{name}, пусть подарки будут крутыми, а праздничный отдых — королевским', withoutName: 'Пусть подарки будут крутыми, а праздничный отдых — королевским' },
    ],
    poetic: [
      { withName: 'Под серебристым сиянием декабрьских звёзд, {name},', withoutName: 'Под серебристым сиянием декабрьских звёзд,' },
      { withName: 'Словно золотые фонари над тихим зимним снегом, {name},', withoutName: 'Словно золотые фонари над тихим зимним снегом,' },
      { withName: 'Где свет свечей шепчет старинные зимние сказки, {name},', withoutName: 'Где свет свечей шепчет старинные зимние сказки,' },
      { withName: 'В хрустальной тишине рождественской ночи, {name},', withoutName: 'В хрустальной тишине рождественской ночи,' },
    ],
    formal: [
      { withName: 'Примите самые искренние поздравления с Рождеством, {name},', withoutName: 'Примите самые искренние поздравления с Рождеством,' },
      { withName: 'С глубоким уважением в этот светлый праздник, {name},', withoutName: 'С глубоким уважением в этот светлый праздник,' },
      { withName: 'Желаем вам благородного и спокойного торжества, {name},', withoutName: 'Желаем вам благородного и спокойного торжества,' },
      { withName: 'Позвольте передать тёплые праздничные пожелания, {name},', withoutName: 'Позвольте передать тёплые праздничные пожелания,' },
    ],
  },
  imagery: {
    heartfelt: [
      'когда огни гирлянд и аромат корицы наполняют весь дом.',
      'среди смеха у огня, горячего какао и пушистого снега.',
      'пока каждая зимняя звезда мягко светит ради тебя.',
      'в окружении дорогих воспоминаний и тихого уюта.',
    ],
    funny: [
      'пока гирлянда снова не запуталась сама по себе.',
      'с запасом сладостей, которого хватит на целую метель.',
      'прежде чем олени съедят всё лучшее печенье.',
      'под любимые зимние хиты и максимальный режим уюта.',
    ],
    poetic: [
      'пусть каждая снежинка принесёт к твоему порогу строчку чуда.',
      'пусть золотой свет зимы бережно укроет все твои мечты.',
      'пусть звон колокольчиков подарит сердцу светлую гармонию.',
      'пусть волшебство этой ночи сияет в каждом новом рассвете.',
    ],
    formal: [
      'подводя итоги достойного года с благодарностью и миром.',
      'чтя светлые традиции доброты, согласия и гостеприимства.',
      'встречая грядущий год с ясностью и уверенным оптимизмом.',
      'в атмосфере гармонии, благополучия и душевного тепла.',
    ],
  },
  relBlessings: {
    parents: [
      'Спасибо, что ваша любовь делает каждое Рождество настоящим домом.',
      'Ваша забота и мудрость остаются моим самым главным подарком.',
      'Желаю вам крепкого здоровья, спокойствия и радостных семейных вечеров.',
      'Каждая добрая традиция сияет ярче благодаря вашей нежности.',
    ],
    bestFriend: [
      'Жизнь становится вдвое ярче рядом с таким верным другом, как ты.',
      'За ещё один незабываемый год смеха, открытий и приключений!',
      'Спасибо, что умеешь превращать обычные дни в настоящий праздник.',
      'Пусть новый год исполнит твои самые смелые планы и мечты.',
    ],
    partner: [
      'Каждый зимний вечер становится сказочным просто потому, что ты рядом.',
      'Ты — мой главный уют, моё вдохновение и самое светлое чудо.',
      'Пусть впереди нас ждёт бесконечное множество тёплых зим вместе.',
      'Твоя любовь согревает сильнее любых огней в самую морозную ночь.',
    ],
    colleague: [
      'Искренне благодарю за отличную совместную работу и поддержку в этом году.',
      'Желаю замечательно отдохнуть и набраться сил в кругу близких.',
      'Твой профессионализм и позитив делают общие задачи вдохновляющими.',
      'Пусть новый год принесёт яркие проекты и достойные победы.',
    ],
    kids: [
      'Пусть сани Санты доставят море сюрпризов, игрушек и весёлого смеха!',
      'Мечтай смело, улыбайся ярко и дари миру своё волшебство!',
      'Пусть рождественское утро начнётся с игр, объятий и сладкого какао!',
      'Сегодня самая яркая звезда на небе сияет специально для тебя!',
    ],
    general: [
      'Пусть ваш дом наполнится здоровьем, согласием и светлой радостью.',
      'Пусть каждое доброе желание обязательно найдёт путь к исполнению.',
      'Желаю душевного тепла, благополучия и прекрасных мгновений с близкими.',
      'Пусть мир и вдохновение сопровождают вас весь наступающий год.',
    ],
  },
  funnyBonus: [
    'Пусть рабочая почта чудесным образом молчит до самого января!',
    'Желаю идеальных подарков, которые не захочется передаривать!',
    'Самое время для лучшего кусочка торта и уютного киномарафона!',
    'Никакой суеты — только смех, вкусняшки и праздничный дзен!',
  ],
  poeticBonus: [
    'Пусть свет рождественской свечи хранит твою душу в покое.',
    'Пусть небеса декабря щедро одарят твой путь золотой удачей.',
    'Каждый огонёк сегодня шепчет о надежде, красоте и обновлении.',
    'Пусть тихая поэзия праздника живёт в твоём сердце круглый год.',
  ],
  formalBonus: [
    'Выражаем искреннюю признательность за доверие и плодотворное партнёрство.',
    'Желаем крепкого здоровья, процветания и впечатляющих достижений.',
    'Пусть праздничные дни подарят обновление сил и светлые перспективы.',
    'С наилучшими пожеланиями стабильности, успеха и благополучия.',
  ],
  closings: {
    heartfelt: ['Счастливого Рождества и светлого Нового года!', 'Крепко обнимаю и желаю добра всегда.', 'Пусть чудо праздника останется с тобой надолго!'],
    funny: ['С Рождеством — оставь мне лучший кусочек десерта!', 'Весёлых, вкусных и максимально уютных праздников!', 'Сияй ярче главной рождественской ёлки!'],
    poetic: ['Пусть звёздный свет бережёт твой Новый год.', 'С Рождеством — в тишине, красоте и тепле.', 'Мира, вдохновения и золотых рассветов тебе.'],
    formal: ['Счастливого Рождества и успешного Нового года.', 'Примите наши самые тёплые поздравления.', 'С пожеланиями мира, здоровья и процветания.'],
  },
});

const PHRASE_BANKS: Record<LanguageCode, LanguagePhraseBank> = {
  en: EN_BANK,
  hi: HI_BANK,
  es: ES_BANK,
  fr: FR_BANK,
  de: DE_BANK,
  pt: PT_BANK,
  ar: AR_BANK,
  zh: ZH_BANK,
  ja: JA_BANK,
  ru: RU_BANK,
};

function assembleWish(
  bank: LanguagePhraseBank,
  relationship: RelationshipKey,
  tone: WishStyleKey,
  recipientName: string,
  oIdx: number,
  iIdx: number,
  bIdx: number,
  cIdx: number
): string {
  const cleanName = recipientName.trim().slice(0, 32);
  const openingItem = bank.openings[tone][oIdx];
  const opening = cleanName
    ? openingItem.withName.replace(/\{name\}/g, cleanName)
    : openingItem.withoutName;

  const imagery = bank.imagery[tone][iIdx];
  const blessing = bank.blessings[relationship][tone][bIdx];
  const closing = bank.closings[tone][cIdx];
  const sep = bank.joiner !== undefined ? bank.joiner : ' ';

  return [opening, imagery, blessing, closing]
    .filter(Boolean)
    .join(sep)
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;!?।])/g, '$1')
    .trim();
}

/**
 * Generates a unique, non-repeating Christmas wish 100% client-side with zero latency.
 * Tracks the last 50 generated wish hashes in sessionStorage + memory to prevent repeats.
 */
export function generateChristmasWish(options: WishGeneratorOptions): string {
  const bank = PHRASE_BANKS[options.language] ?? EN_BANK;
  const openings = bank.openings[options.tone];
  const imagery = bank.imagery[options.tone];
  const blessings = bank.blessings[options.relationship][options.tone];
  const closings = bank.closings[options.tone];

  const { set: seenHashes } = loadHistory();
  const prevHash = options.previousWish?.trim()
    ? hashWish(options.previousWish)
    : null;

  let chosenWish = '';
  let chosenHash = '';
  let chosenIndices = [0, 0, 0, 0];

  const maxAttempts = 48;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const oIdx = pickIndex(openings.length, attempt < 12 ? lastOpeningIdx : -1);
    const iIdx = pickIndex(imagery.length, attempt < 12 ? lastImageryIdx : -1);
    const bIdx = pickIndex(blessings.length, attempt < 12 ? lastBlessingIdx : -1);
    const cIdx = pickIndex(closings.length, attempt < 12 ? lastClosingIdx : -1);

    const candidate = assembleWish(
      bank,
      options.relationship,
      options.tone,
      options.recipientName ?? '',
      oIdx,
      iIdx,
      bIdx,
      cIdx
    );

    const candidateHash = hashWish(candidate);
    chosenWish = candidate;
    chosenHash = candidateHash;
    chosenIndices = [oIdx, iIdx, bIdx, cIdx];

    if (!seenHashes.has(candidateHash) && candidateHash !== prevHash) {
      break;
    }
  }

  [lastOpeningIdx, lastImageryIdx, lastBlessingIdx, lastClosingIdx] = chosenIndices;
  if (chosenHash) {
    rememberHash(chosenHash);
  }

  return chosenWish;
}

/** Returns total unique combinatorial wishes available for a given configuration */
export function getWishCombinationCount(
  language: LanguageCode,
  relationship: RelationshipKey,
  tone: WishStyleKey
): number {
  const bank = PHRASE_BANKS[language] ?? EN_BANK;
  return (
    bank.openings[tone].length *
    bank.imagery[tone].length *
    bank.blessings[relationship][tone].length *
    bank.closings[tone].length
  );
}
